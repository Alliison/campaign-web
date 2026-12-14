// Cliente da API da roleta. O backend é self-hosted; a URL vem de VITE_ROLETA_API_URL
// (por padrão, /api/roleta no mesmo domínio, via proxy do servidor).
//
// Contrato (ver também o backend, quando existir):
//   POST {base}/codigo     {nome, telefone, email}        -> 202 (código enviado por e-mail)
//   POST {base}/verificar  {telefone, codigo}             -> {token}
//   POST {base}/girar      {token}                        -> {premioId}
// Erros: resposta não-2xx com corpo {mensagem}.

const BASE = (import.meta.env.VITE_ROLETA_API_URL as string | undefined) ?? '/api/roleta';

export class RoletaApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

async function post<T>(caminho: string, corpo: unknown): Promise<T> {
    const res = await fetch(`${BASE}${caminho}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', Accept: 'application/json'},
        body: JSON.stringify(corpo),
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

// Modo de teste local: VITE_ROLETA_SKIP_EMAIL=true pula a etapa do código de e-mail e
// simula o giro no navegador. Desligado por padrão; nunca deve ir para produção.
export const PULAR_VERIFICACAO_EMAIL = import.meta.env.VITE_ROLETA_SKIP_EMAIL === 'true';

// Pesos só para o modo de teste (o servidor real decide com a base de pedidos).
const PESOS_TESTE: Record<string, number> = {
    'promocode-1': 40,
    'promocode-2': 25,
    'promocode-5': 10,
    desconto: 15,
    nada: 10,
};

function sortearTeste(): string {
    const total = Object.values(PESOS_TESTE).reduce((s, p) => s + p, 0);
    let cursor = Math.random() * total;
    for (const [id, peso] of Object.entries(PESOS_TESTE)) {
        cursor -= peso;
        if (cursor < 0) return id;
    }
    return 'nada';
}

export const roletaApi = {
    solicitarCodigo: (dados: DadosParticipante) =>
        PULAR_VERIFICACAO_EMAIL ? Promise.resolve() : post<void>('/codigo', dados),
    verificarCodigo: (telefone: string, codigo: string) =>
        PULAR_VERIFICACAO_EMAIL
            ? Promise.resolve({token: 'teste-local'})
            : post<{ token: string }>('/verificar', {telefone, codigo}),
    girar: (token: string) =>
        PULAR_VERIFICACAO_EMAIL
            ? Promise.resolve({premioId: sortearTeste()})
            : post<{ premioId: string }>('/girar', {token}),
};
