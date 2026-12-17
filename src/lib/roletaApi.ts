// Cliente da API da roleta. O backend é self-hosted; a URL vem de VITE_ROLETA_API_URL
// (por padrão, /api/roleta no mesmo domínio, via proxy do servidor).
//
// Contrato (ver também o backend, quando existir):
//   POST {base}/codigo     {nome, telefone, email}  -> 202 (código enviado por e-mail)
//   POST {base}/verificar  {telefone, codigo}       -> {token}  (token = JWT de sessão)
//   POST {base}/estado     {token}                  -> {nome, saldo}  (front usa saldo como giros)
//   POST {base}/girar      {token}                  -> {premioId, cupom?: {token, expiraEm}}
// Erros: resposta não-2xx com corpo {mensagem}.

const BASE = (import.meta.env.VITE_ROLETA_API_URL as string | undefined) ?? '/api/roleta';

export class RoletaApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

async function pedir<T>(metodo: 'GET' | 'POST', caminho: string, opcoes: { token?: string; corpo?: unknown } = {}): Promise<T> {
    const cabecalhos: Record<string, string> = {Accept: 'application/json'};
    if (opcoes.corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
    if (opcoes.token) cabecalhos.Authorization = `Bearer ${opcoes.token}`;

    const res = await fetch(`${BASE}${caminho}`, {
        method: metodo,
        headers: cabecalhos,
        body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    });

    let dados: unknown = null;
    try {
        dados = await res.json();
    } catch {
        dados = null;
    }

    if (!res.ok) {
        const mensagem = (dados as { mensagem?: string } | null)?.mensagem;
        throw new RoletaApiError(mensagem ?? `Erro ${res.status}`, res.status);
    }
    return dados as T;
}

export interface DadosParticipante {
    nome: string;
    telefone: string; // só dígitos, com DDD
    email: string;
}

// Chave da API da roleta. Desligada por padrão (VITE_ROLETA_API_ATIVA=false): não pede nem valida
// o código de e-mail, e o giro é simulado no navegador. Para usar o backend real, defina
// VITE_ROLETA_API_ATIVA=true no .env (ou no ambiente de build).
// Ligada por padrão. O modo simulado (sem API, giros de mentira) só existe em desenvolvimento
// com VITE_ROLETA_API_ATIVA=false. Em produção, uma variável esquecida nunca desliga a API.
export const ROLETA_API_ATIVA = !(import.meta.env.DEV && import.meta.env.VITE_ROLETA_API_ATIVA === 'false');

// Pesos só para o modo de teste (o servidor real decide com a base de pedidos).
// Chances iguais, como no backend (app/premios.py).
const PESOS_TESTE: Record<string, number> = {
    'borda-gratis': 20,
    'entrega-gratis': 20,
    'desconto-5': 20,
    'desconto-10': 20,
    'desconto-15': 20,
};

function sortearTeste(): string {
    const total = Object.values(PESOS_TESTE).reduce((s, p) => s + p, 0);
    let cursor = Math.random() * total;
    for (const [id, peso] of Object.entries(PESOS_TESTE)) {
        cursor -= peso;
        if (cursor < 0) return id;
    }
    return Object.keys(PESOS_TESTE)[0];
}

// Cupom devolvido pelo /girar quando o prêmio gera cupom. O token (5 caracteres) identifica o prêmio no caixa.
export interface CupomRoleta {
    token: string;
    expiraEm: string; // ISO 8601
}

export interface NovoClienteAdmin {
    nome: string;
    telefone: string;
    email?: string;
    giros: number;
    motivo?: string;
}

export interface BonusAdmin {
    quantidade: number;
    motivo: string;
}

export interface Localizacao {
    latitude?: number;
    longitude?: number;
    precisao_m?: number;
    geo_status: 'ok' | 'negada' | 'indisponivel';
}

// Pede a localização ao navegador. Se o cliente aceitar, o servidor usa o GPS (precisa).
// Se negar ou não houver resposta, o servidor cai para a cidade aproximada pelo IP.
export function pedirLocalizacao(): Promise<Localizacao> {
    return new Promise((resolve) => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve({geo_status: 'indisponivel'});
        navigator.geolocation.getCurrentPosition(
            (p) => resolve({latitude: p.coords.latitude, longitude: p.coords.longitude, precisao_m: Math.round(p.coords.accuracy), geo_status: 'ok'}),
            (err) => resolve({geo_status: err.code === 1 ? 'negada' : 'indisponivel'}),
            {enableHighAccuracy: true, timeout: 8000, maximumAge: 60000},
        );
    });
}

export interface AcessoRoleta {
    criadoEm: string;
    ip: string | null;
    userAgent: string | null;
    latitude: number | null;
    longitude: number | null;
    precisaoM: number | null;
    distanciaLojaM: number | null;
    geoStatus: 'ok' | 'negada' | 'indisponivel' | 'ip';
}

export interface DetalheAcessos {
    cliente: {id: number; nome: string; telefone: string};
    logins: string[];
    acessos: AcessoRoleta[];
}

export interface ClienteAdmin {
    id: number;
    nome: string;
    telefone: string;
    email: string;
    origem: string;
    criadoEm: string; // ISO 8601
    giros: number | null;
    logins: number;
    ultimoLogin: string | null;
    acessos: number;
    ultimoAcesso: string | null;
}

export interface ResultadoGiro {
    premioId: string;
    cupom?: CupomRoleta;
}

// Cupom de teste (modo sem backend).
export const CUPOM_TESTE: CupomRoleta = {token: 'TESTE', expiraEm: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString()};

// JWT de teste (sem assinatura). O servidor real emite o token de verdade.
const b64url = (obj: unknown) => btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
export const TOKEN_TESTE = `${b64url({alg: 'none', typ: 'JWT'})}.${b64url({sub: 'teste-local'})}.`;

// Giros do cliente no modo de teste. O servidor real guarda isso junto ao telefone.
let girosTeste = 3;

export const roletaApi = {
    solicitarCodigo: (dados: DadosParticipante) =>
        ROLETA_API_ATIVA ? pedir<void>('POST', '/codigo', {corpo: dados}) : Promise.resolve(),
    // admin = o cliente está na tabela de admins: o front abre o painel de cadastros em vez da roleta.
    verificarCodigo: (telefone: string, codigo: string): Promise<{ token: string; admin: boolean }> => {
        if (ROLETA_API_ATIVA) return pedir<{ token: string; admin: boolean }>('POST', '/verificar', {corpo: {telefone, codigo}});
        girosTeste = 3;
        return Promise.resolve({token: TOKEN_TESTE, admin: false});
    },
    // Painel admin: lista os cadastros. Exige sessão de admin (cabeçalho Authorization).
    listarClientesAdmin: (token: string): Promise<{ clientes: ClienteAdmin[] }> => {
        if (ROLETA_API_ATIVA) return pedir<{ clientes: ClienteAdmin[] }>('GET', '/admin/clientes', {token});
        return Promise.resolve({clientes: []});
    },
    // Registra um carregamento da roleta (IP e aparelho são lidos pelo servidor). Nunca bloqueia a tela.
    registrarEntrada: (token: string | null, loc: Localizacao): Promise<void> => {
        if (ROLETA_API_ATIVA) return pedir<void>('POST', '/entrada', {corpo: {token: token ?? undefined, ...loc}});
        return Promise.resolve();
    },
    detalheClienteAdmin: (token: string, clienteId: number): Promise<DetalheAcessos> => {
        if (ROLETA_API_ATIVA) return pedir<DetalheAcessos>('GET', `/admin/clientes/${clienteId}/acessos`, {token});
        return Promise.resolve({cliente: {id: clienteId, nome: '', telefone: ''}, logins: [], acessos: []});
    },
    cadastrarClienteAdmin: (token: string, dados: NovoClienteAdmin): Promise<{ id: number; giros: number | null }> => {
        if (ROLETA_API_ATIVA) return pedir<{ id: number; giros: number | null }>('POST', '/admin/clientes', {token, corpo: dados});
        return Promise.resolve({id: 0, giros: dados.giros});
    },
    bonificarClienteAdmin: (token: string, clienteId: number, dados: BonusAdmin): Promise<{ id: number; giros: number }> => {
        if (ROLETA_API_ATIVA) return pedir<{ id: number; giros: number }>('POST', `/admin/clientes/${clienteId}/giros`, {token, corpo: dados});
        return Promise.resolve({id: 0, giros: dados.quantidade});
    },
    // O backend lê o token de sessão no corpo (não no cabeçalho) e o saldo vem como `saldo` em /estado.
    me: (token: string): Promise<{ giros: number }> => {
        if (ROLETA_API_ATIVA)
            return pedir<{ nome: string; saldo: number }>('POST', '/estado', {corpo: {token}}).then((r) => ({giros: r.saldo}));
        return Promise.resolve({giros: girosTeste});
    },
    girar: (token: string, loc?: Localizacao): Promise<ResultadoGiro> => {
        if (ROLETA_API_ATIVA) return pedir<ResultadoGiro>('POST', '/girar', {corpo: {token, ...loc}});
        girosTeste = Math.max(0, girosTeste - 1);
        const premioId = sortearTeste();
        // Todo prêmio gera cupom; no modo de teste ele vem com o token de teste.
        return Promise.resolve({premioId, cupom: CUPOM_TESTE});
    },
};
