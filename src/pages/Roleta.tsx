import {FormEvent, useState} from 'react';
import {Link} from 'react-router-dom';
import Roleta from '@/components/Roleta';
import ApresentacaoRoleta from '@/components/ApresentacaoRoleta';
import {apresentacaoJaVista, marcarApresentacaoVista} from '@/lib/apresentacaoRoleta.ts';
import {ROLETA_PRIZES, RoletaPrize} from '@/lib/roleta.ts';
import {PULAR_VERIFICACAO_EMAIL, roletaApi} from '@/lib/roletaApi.ts';
import logo from '@/assets/logo-ticos.webp';

// No iPhone o ícone usa o canto contínuo (squircle) dos ícones do sistema Apple.
const ehIphone = typeof navigator !== 'undefined' && /iPhone|iPod/.test(navigator.userAgent);

type Etapa = 'dados' | 'codigo' | 'girar' | 'premio';

const soDigitos = (valor: string) => valor.replace(/\D/g, '');

// (11) 91354-2015 — só para exibir; o envio é sempre com dígitos.
const formatarTelefone = (valor: string) => {
    const d = soDigitos(valor).slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

const RoletaPage = () => {
    const [etapa, setEtapa] = useState<Etapa>('dados');
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [consentimento, setConsentimento] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [token, setToken] = useState<string | null>(null);
    const [premio, setPremio] = useState<RoletaPrize | null>(null);
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [apresentacaoAberta, setApresentacaoAberta] = useState(() => !apresentacaoJaVista());

    const fecharApresentacao = () => {
        marcarApresentacaoVista();
        setApresentacaoAberta(false);
    };

    const enviarDados = async (e: FormEvent) => {
        e.preventDefault();
        setErro(null);

        if (nome.trim().length < 3) return setErro('Informe seu nome completo.');
        if (soDigitos(telefone).length < 10) return setErro('Informe um telefone com DDD.');
        if (!emailValido(email)) return setErro('Informe um e-mail válido.');
        if (!consentimento) return setErro('Você precisa autorizar o uso dos seus dados para participar.');

        if (PULAR_VERIFICACAO_EMAIL) {
            // Modo de teste local: sem código de e-mail.
            setToken('teste-local');
            setEtapa('girar');
            return;
        }

        setOcupado(true);
        try {
            await roletaApi.solicitarCodigo({
                nome: nome.trim(),
                telefone: soDigitos(telefone),
                email: email.trim(),
            });
            setEtapa('codigo');
        } catch (err) {
            setErro(err instanceof Error ? err.message : 'Não foi possível enviar o código agora.');
        } finally {
            setOcupado(false);
        }
    };

    const verificarCodigo = async (e: FormEvent) => {
        e.preventDefault();
        setErro(null);
        if (!/^\d{6}$/.test(codigo)) return setErro('O código tem 6 números.');

        setOcupado(true);
        try {
            const {token: novo} = await roletaApi.verificarCodigo(soDigitos(telefone), codigo);
            setToken(novo);
            setEtapa('girar');
        } catch (err) {
            setErro(err instanceof Error ? err.message : 'Código inválido.');
        } finally {
            setOcupado(false);
        }
    };

    // O servidor decide o prêmio. Aqui só traduzimos o id devolvido para o segmento da roda.
    const girarNoServidor = async (): Promise<RoletaPrize> => {
        if (!token) throw new Error('Sua verificação expirou. Informe o código novamente.');
        const {premioId} = await roletaApi.girar(token);
        const segmento = ROLETA_PRIZES.find((p) => p.id === premioId);
        if (!segmento) throw new Error('Prêmio desconhecido. Fale com a pizzaria.');
        return segmento;
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-8 p-6">
            <ApresentacaoRoleta aberta={apresentacaoAberta} aoFechar={fecharApresentacao}/>
            <img src={logo} alt="Tico's Pizzaria" className={`h-12 logo-app${ehIphone ? ' logo-ios' : ''}`}/>

            <div className="text-center">
                <h1 className="text-3xl md:text-4xl font-bold">
                    Gire a <span className="text-accent">roleta</span>
                </h1>
                <p className="text-muted-foreground mt-2">
                    {etapa === 'dados' && 'Confirme seus dados para participar.'}
                    {etapa === 'codigo' && 'Digite o código que enviamos para o seu e-mail.'}
                    {etapa === 'girar' && 'Você está participando. Boa sorte!'}
                    {etapa === 'premio' && 'Confira o seu prêmio.'}
                </p>
            </div>

            {etapa === 'dados' && (
                <form onSubmit={enviarDados} className="w-full max-w-sm space-y-4" noValidate>
                    <label className="block space-y-1">
                        <span className="text-sm text-muted-foreground">Nome completo</span>
                        <input
                            className="w-full rounded-md border border-input bg-card px-3 py-2"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            autoComplete="name"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-sm text-muted-foreground">Telefone com DDD</span>
                        <input
                            className="w-full rounded-md border border-input bg-card px-3 py-2"
                            inputMode="tel"
                            value={formatarTelefone(telefone)}
                            onChange={(e) => setTelefone(soDigitos(e.target.value))}
                            autoComplete="tel"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-sm text-muted-foreground">E-mail</span>
                        <input
                            type="email"
                            className="w-full rounded-md border border-input bg-card px-3 py-2"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                        />
                    </label>
                    <label className="flex items-start gap-2 text-sm text-muted-foreground">
                        <input
                            type="checkbox"
                            className="mt-1"
                            checked={consentimento}
                            onChange={(e) => setConsentimento(e.target.checked)}
                        />
                        <span>
                            Autorizo o uso dos meus dados para esta campanha.{' '}
                            <Link to="/politica-privacidade" className="text-accent underline">
                                Política de Privacidade
                            </Link>
                        </span>
                    </label>
                    {erro && <p className="text-sm text-destructive">{erro}</p>}
                    <button
                        type="submit"
                        disabled={ocupado}
                        className="w-full rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground disabled:opacity-50"
                    >
                        {ocupado ? 'Enviando...' : 'Receber código por e-mail'}
                    </button>
                </form>
            )}

            {etapa === 'codigo' && (
                <form onSubmit={verificarCodigo} className="w-full max-w-sm space-y-4" noValidate>
                    <label className="block space-y-1">
                        <span className="text-sm text-muted-foreground">Código de 6 números</span>
                        <input
                            className="w-full rounded-md border border-input bg-card px-3 py-2 text-center text-2xl tracking-[0.4em]"
                            inputMode="numeric"
                            maxLength={6}
                            value={codigo}
                            onChange={(e) => setCodigo(soDigitos(e.target.value).slice(0, 6))}
                            autoComplete="one-time-code"
                        />
                    </label>
                    {erro && <p className="text-sm text-destructive">{erro}</p>}
                    <button
                        type="submit"
                        disabled={ocupado}
                        className="w-full rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground disabled:opacity-50"
                    >
                        {ocupado ? 'Verificando...' : 'Confirmar código'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setErro(null);
                            setEtapa('dados');
                        }}
                        className="w-full text-sm text-muted-foreground underline"
                    >
                        Corrigir os dados
                    </button>
                </form>
            )}

            {etapa === 'girar' && (
                <Roleta
                    prizes={ROLETA_PRIZES}
                    girar={girarNoServidor}
                    onResult={(p) => {
                        setPremio(p);
                        setEtapa('premio');
                    }}
                    onErro={(err) => setErro(err instanceof Error ? err.message : 'Não foi possível girar agora.')}
                />
            )}
            {etapa === 'girar' && erro && <p className="text-sm text-destructive">{erro}</p>}

            {etapa === 'premio' && premio && (
                <div className="rounded-2xl border-2 border-accent bg-card px-6 py-4 text-center shadow-elegant">
                    <p className="text-sm text-muted-foreground">Seu prêmio</p>
                    <p className="text-2xl font-bold text-accent">{premio.label}</p>
                </div>
            )}

            <Link to="/" className="text-sm text-muted-foreground underline underline-offset-4">
                Voltar para a home
            </Link>

            {/* Temporário, para revisão do texto da apresentação. Remover antes do lançamento. */}
            <button
                type="button"
                onClick={() => setApresentacaoAberta(true)}
                className="text-xs text-muted-foreground underline underline-offset-4"
            >
                Ver apresentação
            </button>
        </div>
    );
};

export default RoletaPage;
