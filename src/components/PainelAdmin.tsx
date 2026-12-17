import {FormEvent, useEffect, useState} from 'react';
import {BonusAdmin, ClienteAdmin, NovoClienteAdmin, RoletaApiError, roletaApi} from '@/lib/roletaApi.ts';

interface PainelAdminProps {
    token: string;
    onSair: () => void;
}

const dataHora = (iso: string) =>
    new Date(iso).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});

const telefoneFormatado = (t: string) =>
    t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t;

const mensagemErro = (err: unknown) => (err instanceof Error ? err.message : 'Algo deu errado. Tente de novo.');

const campo = 'w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2 text-sm text-[#fffaf2] placeholder:text-[#fffaf2]/40 focus:outline-none focus:ring-2 focus:ring-[#f8e000]';
const botao = 'rounded-full px-4 py-2 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50';

// Painel de cadastros, só para clientes listados na tabela admins.
const PainelAdmin = ({token, onSair}: PainelAdminProps) => {
    const [clientes, setClientes] = useState<ClienteAdmin[] | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [aviso, setAviso] = useState<string | null>(null);
    const [ocupado, setOcupado] = useState(false);
    const [recarga, setRecarga] = useState(0);

    // Formulário de novo cliente
    const [mostrarNovo, setMostrarNovo] = useState(false);
    const [novo, setNovo] = useState<NovoClienteAdmin>({nome: '', telefone: '', email: '', giros: 0, motivo: ''});

    // Bonificação de um cliente da lista
    const [bonusId, setBonusId] = useState<number | null>(null);
    const [bonus, setBonus] = useState<BonusAdmin>({quantidade: 1, motivo: ''});

    useEffect(() => {
        roletaApi
            .listarClientesAdmin(token)
            .then((r) => setClientes(r.clientes))
            .catch((err) => setErro(err instanceof RoletaApiError && err.status === 403 ? 'Acesso restrito a administradores.' : mensagemErro(err)));
    }, [token, recarga]);

    const cadastrar = async (e: FormEvent) => {
        e.preventDefault();
        setErro(null);
        setAviso(null);
        setOcupado(true);
        try {
            await roletaApi.cadastrarClienteAdmin(token, {
                ...novo,
                email: novo.email?.trim() || undefined,
                motivo: novo.motivo?.trim() || undefined,
            });
            setAviso(`Cliente ${novo.nome.trim()} cadastrado${novo.giros > 0 ? ` com ${novo.giros} giro(s)` : ''}.`);
            setNovo({nome: '', telefone: '', email: '', giros: 0, motivo: ''});
            setMostrarNovo(false);
            setRecarga((n) => n + 1);
        } catch (err) {
            setErro(mensagemErro(err));
        } finally {
            setOcupado(false);
        }
    };

    const bonificar = async (e: FormEvent, clienteId: number, nome: string) => {
        e.preventDefault();
        setErro(null);
        setAviso(null);
        setOcupado(true);
        try {
            const r = await roletaApi.bonificarClienteAdmin(token, clienteId, {quantidade: bonus.quantidade, motivo: bonus.motivo.trim()});
            setAviso(`${nome}: +${bonus.quantidade} giro(s). Saldo agora: ${r.giros}.`);
            setBonusId(null);
            setBonus({quantidade: 1, motivo: ''});
            setRecarga((n) => n + 1);
        } catch (err) {
            setErro(mensagemErro(err));
        } finally {
            setOcupado(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#1b1412] p-6 text-[#fffaf2]">
            <div className="mx-auto max-w-5xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f8e000]">Painel admin</p>
                        <h1 className="mt-1 text-2xl font-bold">Cadastros da roleta</h1>
                        {clientes && <p className="mt-1 text-sm text-[#fffaf2]/70">{clientes.length} {clientes.length === 1 ? 'cadastro' : 'cadastros'} (últimos 500)</p>}
                    </div>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setMostrarNovo((v) => !v)} className={`${botao} bg-[#f8e000] text-[#1b1412]`}>
                            {mostrarNovo ? 'Fechar' : 'Novo cliente'}
                        </button>
                        <button type="button" onClick={onSair} className={`${botao} border-2 border-[#fffaf2]/70`}>
                            Sair
                        </button>
                    </div>
                </div>

                {aviso && <p className="mt-4 rounded-lg bg-[#f8e000]/15 px-4 py-3 text-sm font-semibold text-[#fff3c4]">{aviso}</p>}
                {erro && <p className="mt-4 rounded-lg bg-[#c20019]/30 px-4 py-3 text-sm font-semibold">{erro}</p>}

                {mostrarNovo && (
                    <form onSubmit={cadastrar} className="mt-6 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-5 md:grid-cols-2">
                        <p className="text-sm font-bold md:col-span-2">Cadastrar cliente</p>
                        <input className={campo} placeholder="Nome" required minLength={2} value={novo.nome} onChange={(e) => setNovo({...novo, nome: e.target.value})}/>
                        <input className={campo} placeholder="Telefone (DDD + número)" required inputMode="tel" value={novo.telefone} onChange={(e) => setNovo({...novo, telefone: e.target.value})}/>
                        <input className={campo} placeholder="E-mail (opcional)" type="email" value={novo.email ?? ''} onChange={(e) => setNovo({...novo, email: e.target.value})}/>
                        <input className={campo} placeholder="Giros iniciais" type="number" min={0} max={500} value={novo.giros} onChange={(e) => setNovo({...novo, giros: Number(e.target.value)})}/>
                        <input className={`${campo} md:col-span-2`} placeholder="Motivo (opcional, vai no histórico de giros)" value={novo.motivo ?? ''} onChange={(e) => setNovo({...novo, motivo: e.target.value})}/>
                        <button type="submit" disabled={ocupado} className={`${botao} bg-[#f8e000] text-[#1b1412] md:col-span-2 md:justify-self-start`}>
                            {ocupado ? 'Salvando...' : 'Cadastrar'}
                        </button>
                    </form>
                )}

                {!erro && clientes === null && <p className="mt-6 text-sm text-[#fffaf2]/70">Carregando cadastros...</p>}

                {clientes && clientes.length > 0 && (
                    <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-black/30 text-xs uppercase tracking-wider text-[#fffaf2]/70">
                                <tr>
                                    <th className="px-4 py-3">Data</th>
                                    <th className="px-4 py-3">Nome</th>
                                    <th className="px-4 py-3">Telefone</th>
                                    <th className="px-4 py-3">E-mail</th>
                                    <th className="px-4 py-3">Origem</th>
                                    <th className="px-4 py-3 text-right">Giros</th>
                                    <th className="px-4 py-3"/>
                                </tr>
                            </thead>
                            <tbody>
                                {clientes.map((c) => (
                                    <tr key={c.id} className="border-t border-white/10 align-top">
                                        <td className="whitespace-nowrap px-4 py-3">{dataHora(c.criadoEm)}</td>
                                        <td className="px-4 py-3">{c.nome}</td>
                                        <td className="whitespace-nowrap px-4 py-3">{telefoneFormatado(c.telefone)}</td>
                                        <td className="px-4 py-3">{c.email}</td>
                                        <td className="px-4 py-3">{c.origem}</td>
                                        <td className="px-4 py-3 text-right font-bold">{c.giros ?? '—'}</td>
                                        <td className="px-4 py-3 text-right">
                                            {bonusId === c.id ? null : (
                                                <button type="button" onClick={() => { setBonusId(c.id); setBonus({quantidade: 1, motivo: ''}); }} className={`${botao} border border-[#f8e000] text-[#f8e000]`}>
                                                    Bonificar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {bonusId !== null && clientes && (() => {
                    const alvo = clientes.find((c) => c.id === bonusId);
                    if (!alvo) return null;
                    return (
                        <form onSubmit={(e) => bonificar(e, alvo.id, alvo.nome)} className="mt-4 grid gap-3 rounded-2xl border border-[#f8e000]/40 bg-black/30 p-5 md:grid-cols-[120px_1fr_auto]">
                            <p className="text-sm font-bold md:col-span-3">Bonificar {alvo.nome} ({telefoneFormatado(alvo.telefone)})</p>
                            <input className={campo} type="number" min={1} max={500} required value={bonus.quantidade} onChange={(e) => setBonus({...bonus, quantidade: Number(e.target.value)})}/>
                            <input className={campo} placeholder="Motivo (obrigatório)" required minLength={3} value={bonus.motivo} onChange={(e) => setBonus({...bonus, motivo: e.target.value})}/>
                            <div className="flex gap-2">
                                <button type="submit" disabled={ocupado} className={`${botao} bg-[#f8e000] text-[#1b1412]`}>{ocupado ? '...' : 'Confirmar'}</button>
                                <button type="button" onClick={() => setBonusId(null)} className={`${botao} border border-[#fffaf2]/60`}>Cancelar</button>
                            </div>
                        </form>
                    );
                })()}

                {clientes && clientes.length === 0 && <p className="mt-6 text-sm text-[#fffaf2]/70">Nenhum cadastro ainda.</p>}
            </div>
        </div>
    );
};

export default PainelAdmin;
