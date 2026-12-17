import {FormEvent, InputHTMLAttributes, KeyboardEvent, useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import Roleta from '@/components/Roleta';
import ApresentacaoRoleta from '@/components/ApresentacaoRoleta';
import Celebracao from '@/components/Celebracao';
import PainelAdmin from '@/components/PainelAdmin';
import {SESSAO_DEV} from '@/lib/devSessao.ts';
import {apresentacaoJaVista, marcarApresentacaoVista} from '@/lib/apresentacaoRoleta.ts';
import {ROLETA_PRIZES, RoletaPrize} from '@/lib/roleta.ts';
import {CUPOM_TESTE, CupomRoleta, Localizacao, pedirLocalizacao, ROLETA_API_ATIVA, RoletaApiError, roletaApi, TOKEN_TESTE} from '@/lib/roletaApi.ts';
import {QRCodeSVG} from 'qrcode.react';
import {compartilharPremio, linkWhatsApp, podeCompartilharNativo, textoCompartilhar} from '@/lib/compartilhar.ts';
import logo from '@/assets/logo-ticos.webp';

// No iPhone o ícone usa o canto contínuo (squircle) dos ícones do sistema Apple.
const ehIphone = typeof navigator !== 'undefined' && /iPhone|iPod/.test(navigator.userAgent);

type Etapa = 'dados' | 'codigo' | 'girar' | 'premio' | 'admin';

const soDigitos = (valor: string) => valor.replace(/\D/g, '');

// Celular começa com 9 depois do DDD: já aparece o molde de 11 dígitos, (11) 9____-____.
// Fixo (2 a 5): molde de 10 dígitos. Só para exibir; o estado guarda apenas os dígitos.
const formatarTelefone = (valor: string) => {
    const d = soDigitos(valor).slice(0, 11);
    if (d.length <= 2) return d;
    if (d[2] === '9') {
        const resto = d.slice(3).padEnd(8, '_');
        return `(${d.slice(0, 2)}) 9${resto.slice(0, 4)}-${resto.slice(4, 8)}`;
    }
    const parte = d.slice(2);
    if (parte.length <= 4) return `(${d.slice(0, 2)}) ${parte}`;
    return `(${d.slice(0, 2)}) ${parte.slice(0, 4)}-${parte.slice(4, 8)}`;
};

// Campo com rótulo flutuante: o nome do campo fica dentro dele enquanto está vazio e sobe quando o campo recebe foco ou tem texto.
type CampoFlutuanteProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> & {
    rotulo: string;
    erro?: string | null;
    comErro?: boolean;
};

const CampoFlutuante = ({rotulo, erro, comErro = false, className = '', ...props}: CampoFlutuanteProps) => {
    const preenchido = String(props.value ?? '').length > 0;
    return (
        <label className="block">
            <div className="relative">
                <input
                    {...props}
                    placeholder=" "
                    aria-invalid={comErro}
                    className={`peer w-full rounded-xl border-2 bg-white px-4 pb-2.5 pt-6 text-base text-[#1b1412] outline-none focus:border-accent ${comErro ? 'border-[#c20019]' : 'border-[#e4d2c0] md:border-[#f3d9c4]'} ${className}`}
                />
                <span
                    className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-[#7a6a60] transition-all duration-150 peer-focus:top-2.5 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:text-[#c20019] ${preenchido ? 'top-2.5 translate-y-0 text-xs' : ''}`}
                >
                    {rotulo}
                </span>
            </div>
            {erro && <span className="mt-1 block text-sm font-semibold text-[#c20019] md:text-[#fff3c4]">{erro}</span>}
        </label>
    );
};

// Código em 6 caixas separadas (campo segmentado, ou OTP input), uma por dígito.
// O valor é sempre uma sequência contínua de dígitos, sem buracos.
const CodigoSegmentado = ({valor, aoMudar, comErro = false, desabilitado = false}: {valor: string; aoMudar: (novo: string) => void; comErro?: boolean; desabilitado?: boolean}) => {
    const campos = useRef<(HTMLInputElement | null)[]>([]);
    const focar = (i: number) => campos.current[Math.max(0, Math.min(i, 5))]?.focus();

    const alterar = (i: number, raw: string) => {
        const pos = Math.min(i, valor.length);
        const d = soDigitos(raw);
        if (!d) {
            aoMudar(valor.slice(0, pos) + valor.slice(pos + 1));
            focar(pos - 1);
            return;
        }
        if (d.length === 1) {
            aoMudar((valor.slice(0, pos) + d + valor.slice(pos + 1)).slice(0, 6));
            focar(pos + 1);
            return;
        }
        // Colagem ou preenchimento automático com vários dígitos.
        const novo = (valor.slice(0, pos) + d).slice(0, 6);
        aoMudar(novo);
        focar(novo.length);
    };

    const apagarVazio = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Backspace' || i < valor.length) return;
        e.preventDefault();
        const pos = Math.min(i, valor.length);
        if (pos > 0) aoMudar(valor.slice(0, pos - 1));
        focar(Math.max(pos - 1, 0));
    };

    return (
        <div role="group" aria-label="Código de 6 números" className="grid grid-cols-6 gap-2">
            {Array.from({length: 6}, (_, i) => (
                <input
                    key={i}
                    ref={(el) => {
                        campos.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    autoFocus={i === 0}
                    aria-label={`Dígito ${i + 1} de 6`}
                    value={valor[i] ?? ''}
                    onChange={(e) => alterar(i, e.target.value)}
                    onKeyDown={(e) => apagarVazio(i, e)}
                    onFocus={(e) => e.target.select()}
                    disabled={desabilitado}
                    className={`h-20 w-full rounded-xl border-2 bg-[#fffaf2] text-center text-3xl font-bold text-[#1b1412] outline-none focus:border-accent disabled:opacity-60 ${comErro ? 'border-[#fff3c4]' : 'border-[#f3d9c4]'}`}
                />
            ))}
        </div>
    );
};

const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

const RoletaPage = () => {
    // Só no servidor de desenvolvimento: ?etapa=dados|codigo|girar|premio e ?apresentacao=1 abrem cada tela direto, para revisão.
    const revisao = import.meta.env.DEV ? new URLSearchParams(window.location.search) : null;
    const etapaRevisao = revisao?.get('etapa');
    // Dev: com sessão de teste no .env.local, pula o código por e-mail (admin vai ao painel, cliente à roleta).
    const sessaoDev = etapaRevisao ? null : SESSAO_DEV;
    const [etapa, setEtapa] = useState<Etapa>(() => {
        if (sessaoDev) return sessaoDev.admin ? 'admin' : 'girar';
        return etapaRevisao === 'codigo' || etapaRevisao === 'girar' || etapaRevisao === 'premio' ? etapaRevisao : 'dados';
    });
    const [nome, setNome] = useState('');
    const [emailTocado, setEmailTocado] = useState(false);
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [consentimento, setConsentimento] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [token, setToken] = useState<string | null>(() => {
        if (sessaoDev) return sessaoDev.token;
        return etapaRevisao === 'girar' || etapaRevisao === 'premio' ? TOKEN_TESTE : null;
    });
    const [premio, setPremio] = useState<RoletaPrize | null>(etapaRevisao === 'premio' ? ROLETA_PRIZES[0] : null);
    // Cupom do giro atual, vindo do /girar. Só existe quando o prêmio gera cupom.
    const [cupom, setCupom] = useState<CupomRoleta | null>(etapaRevisao === 'premio' ? CUPOM_TESTE : null);
    // Saldo de giros, lido do /me com o token de sessão. null enquanto carrega.
    const [giros, setGiros] = useState<number | null>(null);
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState<string | null>(null);
    const [apresentacaoAberta, setApresentacaoAberta] = useState(() => revisao?.get('apresentacao') === '1' || !apresentacaoJaVista());

    const fecharApresentacao = () => {
        marcarApresentacaoVista();
        setApresentacaoAberta(false);
    };

    const enviarDados = async (e: FormEvent) => {
        e.preventDefault();
        setErro(null);

        if (nome.trim().length < 3) return setErro('Informe seu nome completo.');
        if (![10, 11].includes(soDigitos(telefone).length)) return setErro('Informe seu telefone com DDD.');
        if (!emailValido(email)) return setErro('Informe um e-mail válido.');
        if (!consentimento) return setErro('Você precisa autorizar o uso dos seus dados para participar.');

        if (!ROLETA_API_ATIVA) {
            // API desligada: sem código de e-mail, giro simulado no navegador.
            setToken(TOKEN_TESTE);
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

    const confirmarCodigo = async (valorCodigo: string) => {
        setErro(null);
        if (valorCodigo.length !== 6) return setErro('O código tem 6 números.');

        setOcupado(true);
        try {
            const {token: sessao, admin} = await roletaApi.verificarCodigo(soDigitos(telefone), valorCodigo);
            setToken(sessao);
            setEtapa(admin ? 'admin' : 'girar');
        } catch (err) {
            setErro(err instanceof Error ? err.message : 'Código inválido.');
        } finally {
            setOcupado(false);
        }
    };

    const verificarCodigo = (e: FormEvent) => {
        e.preventDefault();
        void confirmarCodigo(codigo);
    };

    // Ao preencher o sexto dígito, a verificação começa sozinha.
    useEffect(() => {
        if (etapa === 'codigo' && codigo.length === 6 && !ocupado) void confirmarCodigo(codigo);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [codigo, etapa]);

    const naRoleta = etapa === 'girar' || etapa === 'premio';

    // Os giros vêm sempre do /me, com o token de sessão. Carrega ao entrar na roleta.
    useEffect(() => {
        if (!naRoleta || !token || giros !== null) return;
        roletaApi
            .me(token)
            .then(({giros: saldo}) => setGiros(saldo))
            .catch((err) => {
                if (err instanceof RoletaApiError && err.status === 401) return voltarAoInicio();
                setErro(err instanceof Error ? err.message : 'Não foi possível carregar seus giros.');
            });
    }, [naRoleta, token, giros]);

    // Mantém a sessão viva enquanto o cliente interage (toque, clique, tecla). Sem interação, a sessão vence pelo TTL.
    // Usa /estado como batimento: renova o prazo no backend e atualiza o saldo. Limitado a um envio por minuto.
    useEffect(() => {
        if (!naRoleta || !token || token === TOKEN_TESTE) return;
        let ultimoEnvio = Date.now();
        const batimento = () => {
            const agora = Date.now();
            if (agora - ultimoEnvio < 60_000) return;
            ultimoEnvio = agora;
            roletaApi
                .me(token)
                .then(({giros: saldo}) => setGiros(saldo))
                .catch((err) => {
                    if (err instanceof RoletaApiError && err.status === 401) {
                        setToken(null);
                        setGiros(null);
                        setPremio(null);
                        setCupom(null);
                        setErro('Sua sessão expirou. Confirme seus dados e receba um novo código.');
                        setEtapa('dados');
                    }
                });
        };
        const eventos = ['pointerdown', 'keydown', 'touchstart'] as const;
        eventos.forEach((e) => window.addEventListener(e, batimento, {passive: true}));
        return () => eventos.forEach((e) => window.removeEventListener(e, batimento));
    }, [naRoleta, token]);

    // Sessão expirada: limpa o token e volta ao início (os dados digitados continuam preenchidos).
    const voltarAoInicio = () => {
        setToken(null);
        setGiros(null);
        setPremio(null);
        setCupom(null);
        setErro('Sua sessão expirou. Confirme seus dados e receba um novo código.');
        setEtapa('dados');
    };

    // O servidor decide o prêmio. Aqui só traduzimos o id devolvido para o segmento da roda.
    // Localização pedida uma vez por carregamento; cada entrada é registrada no servidor (com a sessão, quando houver).
    const localPromessa = useRef<Promise<Localizacao> | null>(null);
    useEffect(() => {
        if (!ROLETA_API_ATIVA) return;
        if (!localPromessa.current) localPromessa.current = pedirLocalizacao();
        localPromessa.current
            .then((loc) => roletaApi.registrarEntrada(token, loc))
            .catch(() => undefined);
    }, [token]);

    const girarNoServidor = async (): Promise<RoletaPrize> => {
        if (!token) throw new Error('Sua sessão expirou. Informe o código novamente.');
        const loc = localPromessa.current ? await localPromessa.current : undefined;
        const {premioId, cupom: cupomDoGiro} = await roletaApi.girar(token, loc);
        // Atualiza o saldo pelo /me. Se falhar, mantém o último valor conhecido.
        roletaApi.me(token).then(({giros: saldo}) => setGiros(saldo)).catch(() => undefined);
        const segmento = ROLETA_PRIZES.find((p) => p.id === premioId);
        if (!segmento) throw new Error('Prêmio desconhecido. Fale com a pizzaria.');
        setCupom(cupomDoGiro ?? null);
        return segmento;
    };

    // No desktop, as telas de dados e código ganham duas colunas: título à esquerda, formulário em cartão à direita.
    const emFormulario = etapa === 'dados' || etapa === 'codigo';
    const raizClasses = emFormulario
        ? 'relative min-h-screen flex flex-col text-[#fdf3e7] md:grid md:grid-cols-2 md:items-center md:gap-0 md:p-0'
        : 'min-h-screen flex flex-col items-center justify-center gap-8 p-6 text-[#fdf3e7]';
    const cartaoDesktop = emFormulario ? 'md:max-w-none md:rounded-3xl md:border md:border-white/10 md:bg-black/30 md:p-9 md:shadow-2xl md:backdrop-blur' : '';
    const formularioCompleto = nome.trim().length >= 3 && [10, 11].includes(soDigitos(telefone).length) && emailValido(email) && consentimento;
    const emailComErro = emailTocado && email.trim() !== '' && !emailValido(email);
    const etapasDesktop = ['Seus dados', 'Código'];
    const etapaAtual = etapa === 'codigo' ? 1 : 0;

    // Barra temporária de revisão (remover antes do lançamento).
    const barraRevisao = (
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
            <button type="button" onClick={() => setApresentacaoAberta(true)} className="underline underline-offset-4">
                Ver apresentação
            </button>
            <button type="button" onClick={() => setEtapa('codigo')} className="underline underline-offset-4">
                Ver etapa do código
            </button>
            <button
                type="button"
                onClick={() => {
                    setToken(TOKEN_TESTE);
                    setGiros(null);
                    setPremio(null);
                    setCupom(null);
                    setEtapa('girar');
                }}
                className="underline underline-offset-4"
            >
                Ver etapa da roleta
            </button>
            <button
                type="button"
                onClick={() => {
                    setToken(TOKEN_TESTE);
                    setGiros(null);
                    setPremio(ROLETA_PRIZES[0]);
                    setCupom(CUPOM_TESTE);
                    setEtapa('premio');
                }}
                className="underline underline-offset-4"
            >
                Ver tela do prêmio
            </button>
            {import.meta.env.DEV && (
                <a href="/__email/codigo" target="_blank" rel="noopener" className="underline underline-offset-4">
                    Ver template do e-mail
                </a>
            )}
        </div>
    );

    if (etapa === 'admin' && token) {
        return (
            <PainelAdmin
                token={token}
                onSair={() => {
                    setToken(null);
                    setErro(null);
                    setEtapa('dados');
                }}
            />
        );
    }

    if (naRoleta) {
        const saldo =
            giros === null
                ? erro
                    ? 'Não foi possível carregar seus giros'
                    : 'Carregando seus giros...'
                : giros === 0
                  ? 'Você não tem giros disponíveis'
                  : `${giros} ${giros === 1 ? 'giro disponível' : 'giros disponíveis'}`;
        const ganhou = premio !== null;

        return (
            <div
                className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden px-6 py-10 text-center text-[#fffaf2]"
                style={{background: 'radial-gradient(120% 70% at 50% -10%, #e3142f 0%, #b0001b 45%, #6e0712 100%)'}}
            >
                <ApresentacaoRoleta aberta={apresentacaoAberta} aoFechar={fecharApresentacao} fixa={revisao?.get('apresentacao') === '1'}/>
                {etapa === 'premio' && ganhou && <Celebracao/>}

                <img src="/ticos/assets/logo-tico-completa.png" alt="Tico's Pizzaria" className="w-56 md:w-64"/>

                {etapa === 'girar' && (
                    <>
                        <div>
                            <p className="rotulo text-[#f8e000]">Sua vez de girar</p>
                            <h1 className="mt-1 text-4xl font-bold leading-tight md:text-5xl">
                                Gire e <span className="text-[#f8e000]">ganhe</span>
                            </h1>
                        </div>
                        <p className="rounded-full border-2 border-[#f8e000] px-5 py-2 text-sm font-bold text-[#f8e000]">{saldo}</p>
                        <Roleta
                            disabled={giros === null || giros === 0}
                            prizes={ROLETA_PRIZES}
                            girar={girarNoServidor}
                            onResult={(p) => {
                                setPremio(p);
                                setEtapa('premio');
                            }}
                            onErro={(err) => {
                                if (err instanceof RoletaApiError && err.status === 401) return voltarAoInicio();
                                setErro(err instanceof Error ? err.message : 'Não foi possível girar agora.');
                            }}
                        />
                        {erro && <p className="rounded-lg bg-black/25 px-3 py-2 text-sm font-semibold text-[#fff3c4]">{erro}</p>}
                        <Link to="/" className="text-sm text-[#fffaf2]/90 underline underline-offset-4">
                            Voltar para a home
                        </Link>
                    </>
                )}

                {etapa === 'premio' && premio && (
                    <>
                        <div>
                            <p className="rotulo text-[#f8e000]">{ganhou ? 'Parabéns!' : 'Não foi dessa vez'}</p>
                            <h1 className="mt-1 text-4xl font-bold leading-tight md:text-5xl">
                                {ganhou ? 'Você ganhou' : 'Tente de novo'}
                            </h1>
                        </div>
                        <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-[#fffaf2] text-[#1b1412] shadow-2xl">
                            <div className="h-3 bg-[#f8e000]"/>
                            <div className="px-8 py-8">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1b1412]/60">Seu prêmio</p>
                                {premio.foto && (
                                    // A fatia sorteada sai da roleta: o setor é girado para apontar para cima, com o vértice na base.
                                    <div className="relative mx-auto mt-4 h-44 w-full overflow-hidden" aria-hidden="true">
                                        <img
                                            src={premio.foto}
                                            alt=""
                                            className="absolute left-1/2 top-full w-[300px] max-w-none"
                                            style={{
                                                transform: `translate(-50%, -50%) rotate(${-(ROLETA_PRIZES.findIndex((p) => p.id === premio.id) * (360 / ROLETA_PRIZES.length) + 360 / ROLETA_PRIZES.length / 2)}deg)`,
                                            }}
                                        />
                                    </div>
                                )}
                                <p className="mt-3 text-center text-4xl font-extrabold text-[#c20019]">{premio.label}</p>
                                {ganhou && cupom && (
                                    <div className="mt-6 flex flex-col items-center gap-3 border-t border-[#1b1412]/10 pt-6">
                                        <QRCodeSVG value={cupom.token} size={176} level="M" marginSize={2} title={`Cupom ${cupom.token}`} />
                                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1b1412]/60">Token do cupom</p>
                                        <p className="font-mono text-3xl font-extrabold tracking-[0.3em] text-[#1b1412]">{cupom.token}</p>
                                    </div>
                                )}
                                {ganhou && !cupom && (
                                    <p className="mt-6 border-t border-[#1b1412]/10 pt-6 text-center text-sm text-[#1b1412]/70">
                                        Cupom indisponível. Fale com a pizzaria.
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="flex w-full max-w-sm flex-col gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setPremio(null);
                                    setCupom(null);
                                    setErro(null);
                                    setEtapa('girar');
                                }}
                                className="w-full rounded-full bg-accent px-6 py-4 text-lg font-extrabold text-[#1b1412] shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)] transition active:scale-[0.98]"
                            >
                                Voltar à roleta
                            </button>
                            {podeCompartilharNativo() ? (
                                // Abre a folha de compartilhamento do aparelho (WhatsApp, Instagram etc.).
                                <button
                                    type="button"
                                    onClick={() => void compartilharPremio(premio.label).catch(() => undefined)}
                                    className="w-full rounded-full border-2 border-[#fffaf2]/80 px-6 py-4 text-lg font-bold text-[#fffaf2] transition active:scale-[0.98]"
                                >
                                    Compartilhar
                                </button>
                            ) : (
                                // Computador: sem folha nativa, usa o WhatsApp Web e copiar a mensagem.
                                <div className="flex w-full gap-3">
                                    <a
                                        href={linkWhatsApp(premio.label)}
                                        target="_blank"
                                        rel="noopener"
                                        className="flex-1 rounded-full border-2 border-[#fffaf2]/80 px-4 py-4 text-base font-bold text-[#fffaf2] transition active:scale-[0.98]"
                                    >
                                        WhatsApp
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => void navigator.clipboard?.writeText(textoCompartilhar(premio.label)).catch(() => undefined)}
                                        className="flex-1 rounded-full border-2 border-[#fffaf2]/80 px-4 py-4 text-base font-bold text-[#fffaf2] transition active:scale-[0.98]"
                                    >
                                        Copiar mensagem
                                    </button>
                                </div>
                            )}
                            <Link to="/" className="text-sm text-[#fffaf2]/90 underline underline-offset-4">
                                Voltar para a home
                            </Link>
                        </div>
                    </>
                )}

                <div className="mt-4">{barraRevisao}</div>
            </div>
        );
    }

    return (
        <div className={raizClasses} style={{background: "radial-gradient(120% 70% at 50% -10%, #e3142f 0%, #b0001b 45%, #6e0712 100%)"}}>
            <ApresentacaoRoleta aberta={apresentacaoAberta} aoFechar={fecharApresentacao} fixa={revisao?.get('apresentacao') === '1'}/>
            <div className={`flex flex-col items-center gap-8 ${emFormulario ? 'relative h-[34vh] min-h-[240px] justify-center overflow-hidden rounded-b-[44px] pt-6 pb-10 md:h-auto md:min-h-screen md:row-span-full md:items-end md:justify-center md:rounded-none md:p-16 md:pt-16' : ''}`}>
            {emFormulario && (
                <div aria-hidden className="absolute inset-0 md:[-webkit-mask-image:linear-gradient(90deg,#000_45%,transparent_100%)] md:[mask-image:linear-gradient(90deg,#000_45%,transparent_100%)]">
                    <img src="/ticos/assets/fotos/fachada-noite-1600.webp" alt="" className="h-full w-full object-[62%_50%] opacity-80 md:object-cover md:object-center"/>
                    <div className="absolute inset-0 bg-[#8a0a16]/45"/>
                </div>
            )}
            <div className="relative flex flex-col items-center gap-6 md:gap-8">
            <img src={logo} alt="Tico's Pizzaria" className={`h-12 logo-app${ehIphone ? ' logo-ios' : ''} ${emFormulario ? 'hidden' : ''}`}/>
            {emFormulario && (
                <img src="/ticos/assets/logo-tico-completa.png" alt="Tico's Pizzaria" className="relative block w-64 md:w-80"/>
            )}

            <div className={`text-center ${emFormulario ? 'md:relative' : ''}`}>
                <h1 className={`font-bold leading-tight ${emFormulario ? 'text-3xl md:text-6xl' : 'text-4xl md:text-5xl'}`}>
                    Gire a <span className="text-accent">roleta</span>
                </h1>
                <p className={`mt-2 text-[#fdf3e7]/90 ${emFormulario ? 'hidden text-base md:block' : 'text-lg'}`}>
                    {etapa === 'dados' && 'Verifique seus giros disponíveis pelo telefone do seu pedido.'}
                    {etapa === 'codigo' && 'Digite o código que enviamos para o seu e-mail.'}
                </p>
            </div>
            </div>
            </div>

            <div className={emFormulario ? `relative z-10 -mt-8 w-full flex-1 rounded-t-[32px] bg-[#fffaf2] px-6 pb-24 pt-8 text-[#1b1412] shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.45)] md:col-start-2 md:row-start-1 md:mt-0 md:max-w-lg md:justify-self-center md:self-center md:pb-0 md:rounded-none md:bg-transparent md:p-0 md:text-[#fdf3e7] md:shadow-none` : 'w-full max-w-sm'}>
            {emFormulario && (
                <ol className="mb-6 flex items-center justify-center gap-2 text-sm md:mb-5 md:gap-3">
                    {etapasDesktop.map((rotulo, i) => (
                        <li key={rotulo} className="flex items-center gap-2">
                            <span className={`flex h-7 w-7 items-center justify-center rounded-full font-bold ${i <= etapaAtual ? 'bg-[#c20019] text-white md:bg-accent md:text-[#1b1412]' : 'border border-[#1b1412]/30 text-[#1b1412]/60 md:border-white/40 md:text-[#fdf3e7]/70'}`}>{i + 1}</span>
                            <span className={`${i === etapaAtual ? 'font-semibold text-[#1b1412] md:text-[#fdf3e7]' : 'text-[#1b1412]/60 md:text-[#fdf3e7]/70 hidden md:inline'}`}>{rotulo}</span>
                            {i < etapasDesktop.length - 1 && <span className="mx-1 hidden h-px w-10 bg-[#1b1412]/20 md:mx-2 md:block md:bg-white/30"/>}
                        </li>
                    ))}
                </ol>
            )}

            {etapa === 'dados' && (
                <form onSubmit={enviarDados} className={`w-full max-w-sm space-y-4 ${cartaoDesktop}`} noValidate>
                    <CampoFlutuante
                        rotulo="Nome"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        autoComplete="name"
                        autoFocus
                    />
                    <CampoFlutuante
                        rotulo="Telefone"
                        inputMode="tel"
                        value={formatarTelefone(telefone)}
                        onChange={(e) => setTelefone(soDigitos(e.target.value))}
                        autoComplete="tel"
                    />
                    <CampoFlutuante
                        rotulo="E-mail"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setEmailTocado(true)}
                        autoComplete="email"
                        comErro={emailComErro}
                        erro={emailComErro ? 'Confira o e-mail. Exemplo: nome@exemplo.com' : null}
                    />
                    <label className="flex items-start gap-2 text-sm text-[#1b1412]/80 md:text-[#fdf3e7]/90">
                        <input
                            type="checkbox"
                            className="mt-1"
                            checked={consentimento}
                            onChange={(e) => setConsentimento(e.target.checked)}
                        />
                        <span>
                            Autorizo o uso dos meus dados nesta campanha.{' '}
                            <Link to="/politica-privacidade" className="text-[#c20019] underline md:text-accent">
                                Política de Privacidade
                            </Link>
                        </span>
                    </label>
                    {erro && <p className="rounded-lg bg-[#c20019]/10 px-3 py-2 text-sm font-semibold text-[#c20019] md:bg-black/25 md:text-[#fff3c4]">{erro}</p>}
                    <button
                        type="submit"
                        disabled={ocupado || !formularioCompleto}
                        className="w-full rounded-full bg-[#c20019] px-6 py-4 text-lg font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(194,0,25,0.6)] md:bg-accent md:text-[#1b1412] md:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                    >
                        {ocupado ? 'Enviando...' : 'Receber código por e-mail'}
                    </button>
                </form>
            )}

            {etapa === 'codigo' && (
                <form onSubmit={verificarCodigo} className={`w-full max-w-sm space-y-4 ${cartaoDesktop}`} noValidate>
                    <div className="space-y-2">
                        <span className="block text-sm font-semibold text-[#fdf3e7]">Código de 6 números</span>
                        <CodigoSegmentado valor={codigo} aoMudar={setCodigo} desabilitado={ocupado}/>
                    </div>
                    {erro && <p className="rounded-lg bg-[#c20019]/10 px-3 py-2 text-sm font-semibold text-[#c20019] md:bg-black/25 md:text-[#fff3c4]">{erro}</p>}
                    <button
                        type="submit"
                        disabled={ocupado}
                        className="w-full rounded-full bg-[#c20019] px-6 py-4 text-lg font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(194,0,25,0.6)] md:bg-accent md:text-[#1b1412] md:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.55)] transition active:scale-[0.98] disabled:opacity-50"
                    >
                        {ocupado && <span className="mr-3 inline-block h-5 w-5 animate-spin rounded-full border-[3px] border-white border-t-transparent md:border-[#1b1412] align-[-4px]" aria-hidden/>}
                        {ocupado ? 'Verificando seu código...' : 'Confirmar código'}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setErro(null);
                            setEtapa('dados');
                        }}
                        className="w-full text-sm text-[#1b1412]/70 underline md:text-[#fdf3e7]/90"
                    >
                        Corrigir os dados
                    </button>
                </form>
            )}


                {emFormulario && (
                    <Link to="/" className="mt-8 block text-center text-sm text-[#1b1412]/70 underline underline-offset-4 md:mt-6 md:text-[#fdf3e7]/90">
                        Voltar para a home
                    </Link>
                )}
            </div>

            <div className="absolute inset-x-0 bottom-3 z-20 px-4 text-[#1b1412]/60 md:static md:col-start-2 md:row-start-1 md:mb-6 md:self-end md:justify-self-center md:text-[#fdf3e7]/80">
                {barraRevisao}
            </div>
        </div>
    );
};

export default RoletaPage;
