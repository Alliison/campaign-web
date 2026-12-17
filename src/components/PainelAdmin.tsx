import {FormEvent, useEffect, useMemo, useState} from 'react';
import {Gift, LogOut, Minus, Plus, Search, Ticket, UserPlus, Users} from 'lucide-react';
import DetalheClienteAdmin from '@/components/DetalheClienteAdmin';
import {Badge} from '@/components/ui/badge';
import {Button} from '@/components/ui/button';
import {Card, CardContent} from '@/components/ui/card';
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Skeleton} from '@/components/ui/skeleton';
import {Textarea} from '@/components/ui/textarea';
import {useToast} from '@/hooks/use-toast';
import {BonusAdmin, ClienteAdmin, NovoClienteAdmin, RoletaApiError, roletaApi} from '@/lib/roletaApi.ts';

interface PainelAdminProps {
    token: string;
    onSair: () => void;
}

const ORIGENS: Record<string, string> = {
    roleta: 'Roleta',
    admin: 'Painel',
    base_2025: 'Base 2025',
    base_2026: 'Base 2026',
};

const dataCurta = (iso: string) =>
    new Date(iso).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'});

const telefoneFormatado = (t: string) =>
    t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t;

const somenteDigitos = (v: string) => v.replace(/\D/g, '').slice(0, 13);

const mensagemErro = (err: unknown) => (err instanceof Error ? err.message : 'Algo deu errado. Tente de novo.');

const PainelAdmin = ({token, onSair}: PainelAdminProps) => {
    const {toast} = useToast();
    const [clientes, setClientes] = useState<ClienteAdmin[] | null>(null);
    const [erro, setErro] = useState<string | null>(null);
    const [busca, setBusca] = useState('');
    const [recarga, setRecarga] = useState(0);

    // Diálogo de novo cliente
    const [novoAberto, setNovoAberto] = useState(false);
    const [novo, setNovo] = useState({nome: '', telefone: '', email: '', giros: '0', motivo: ''});
    const [erroNovo, setErroNovo] = useState<string | null>(null);

    // Diálogo de bonificação
    const [alvo, setAlvo] = useState<ClienteAdmin | null>(null);
    const [bonus, setBonus] = useState({quantidade: '1', motivo: ''});
    const [erroBonus, setErroBonus] = useState<string | null>(null);

    const [ocupado, setOcupado] = useState(false);
    // Histórico de um cliente (logins e acessos)
    const [detalheDe, setDetalheDe] = useState<ClienteAdmin | null>(null);

    useEffect(() => {
        setErro(null);
        roletaApi
            .listarClientesAdmin(token)
            .then((r) => setClientes(r.clientes))
            .catch((err) =>
                setErro(err instanceof RoletaApiError && err.status === 403 ? 'Acesso restrito a administradores.' : mensagemErro(err)),
            );
    }, [token, recarga]);

    const filtrados = useMemo(() => {
        if (!clientes) return null;
        const q = busca.trim().toLowerCase();
        const digitos = q.replace(/\D/g, '');
        if (!q) return clientes;
        return clientes.filter(
            (c) =>
                c.nome.toLowerCase().includes(q) ||
                c.email.toLowerCase().includes(q) ||
                (digitos.length > 0 && c.telefone.includes(digitos)),
        );
    }, [clientes, busca]);

    const totalGiros = clientes?.reduce((soma, c) => soma + (c.giros ?? 0), 0) ?? 0;
    const comGiros = clientes?.filter((c) => (c.giros ?? 0) > 0).length ?? 0;

    const abrirNovo = () => {
        setNovo({nome: '', telefone: '', email: '', giros: '0', motivo: ''});
        setErroNovo(null);
        setNovoAberto(true);
    };

    const abrirBonus = (c: ClienteAdmin) => {
        setBonus({quantidade: '1', motivo: ''});
        setErroBonus(null);
        setAlvo(c);
    };

    const cadastrar = async (e: FormEvent) => {
        e.preventDefault();
        setErroNovo(null);
        const giros = Number(novo.giros) || 0;
        const dados: NovoClienteAdmin = {
            nome: novo.nome.trim(),
            telefone: novo.telefone,
            email: novo.email.trim() || undefined,
            giros,
            motivo: novo.motivo.trim() || undefined,
        };
        setOcupado(true);
        try {
            await roletaApi.cadastrarClienteAdmin(token, dados);
            toast({title: 'Cliente cadastrado', description: `${dados.nome}${giros > 0 ? ` com ${giros} giro(s)` : ''}.`});
            setNovoAberto(false);
            setRecarga((n) => n + 1);
        } catch (err) {
            setErroNovo(mensagemErro(err));
        } finally {
            setOcupado(false);
        }
    };

    const bonificar = async (e: FormEvent) => {
        e.preventDefault();
        if (!alvo) return;
        setErroBonus(null);
        setOcupado(true);
        try {
            const dados: BonusAdmin = {quantidade: Number(bonus.quantidade), motivo: bonus.motivo.trim()};
            const r = await roletaApi.bonificarClienteAdmin(token, alvo.id, dados);
            toast({title: `+${dados.quantidade} giro(s) para ${alvo.nome}`, description: `Saldo agora: ${r.giros}.`});
            setAlvo(null);
            setRecarga((n) => n + 1);
        } catch (err) {
            setErroBonus(mensagemErro(err));
        } finally {
            setOcupado(false);
        }
    };

    const quantidadeBonus = Number(bonus.quantidade) || 0;
    const ajustarBonus = (delta: number) => setBonus((b) => ({...b, quantidade: String(Math.min(500, Math.max(1, (Number(b.quantidade) || 0) + delta)))}));

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-10 border-b border-border bg-background/85 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-6">
                    <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-accent-foreground">
                            <Ticket className="h-5 w-5" aria-hidden/>
                        </span>
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">Tico's · Painel admin</p>
                            <h1 className="text-lg font-bold leading-tight">Cadastros da roleta</h1>
                        </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onSair} className="text-muted-foreground">
                        <LogOut aria-hidden/>
                        Sair
                    </Button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-6 md:py-8">
                <section className="grid grid-cols-3 gap-3 md:gap-4" aria-label="Resumo">
                    <Stat icone={<Users className="h-4 w-4" aria-hidden/>} rotulo="Cadastros" valor={clientes?.length} />
                    <Stat icone={<Gift className="h-4 w-4" aria-hidden/>} rotulo="Com giros" valor={clientes ? comGiros : undefined} />
                    <Stat icone={<Ticket className="h-4 w-4" aria-hidden/>} rotulo="Giros em aberto" valor={clientes ? totalGiros : undefined} destaque />
                </section>

                <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden/>
                        <Input
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            placeholder="Buscar por nome, telefone ou e-mail"
                            className="pl-9"
                            aria-label="Buscar cliente"
                        />
                    </div>
                    <Button onClick={abrirNovo} className="w-full sm:w-auto">
                        <UserPlus aria-hidden/>
                        Novo cliente
                    </Button>
                </section>

                {erro && (
                    <div role="alert" className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                        <p className="font-medium">{erro}</p>
                        <Button variant="outline" size="sm" onClick={onSair}>Entrar de novo</Button>
                    </div>
                )}

                {!erro && clientes === null && <ListaCarregando />}

                {filtrados && filtrados.length === 0 && !erro && (
                    <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                        {clientes && clientes.length === 0 ? 'Nenhum cadastro ainda.' : 'Nenhum cliente encontrado para essa busca.'}
                    </div>
                )}

                {filtrados && filtrados.length > 0 && (
                    <>
                        {/* Desktop: tabela */}
                        <Card className="hidden overflow-hidden md:block">
                            <table className="w-full text-sm">
                                <thead className="border-b border-border bg-secondary/40 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Cliente</th>
                                        <th className="px-5 py-3 font-semibold">Telefone</th>
                                        <th className="px-5 py-3 font-semibold">Origem</th>
                                        <th className="px-5 py-3 text-right font-semibold">Logins</th>
                                        <th className="px-5 py-3 font-semibold">Último acesso</th>
                                        <th className="px-5 py-3 font-semibold">Cadastro</th>
                                        <th className="px-5 py-3 text-right font-semibold">Giros</th>
                                        <th className="px-5 py-3" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtrados.map((c) => (
                                        <tr key={c.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30">
                                            <td className="px-5 py-3">
                                                <button type="button" onClick={() => setDetalheDe(c)} className="text-left font-semibold underline-offset-4 hover:underline">
                                                    {c.nome}
                                                </button>
                                                <p className="text-xs text-muted-foreground">{c.email}</p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3 tabular-nums">{telefoneFormatado(c.telefone)}</td>
                                            <td className="px-5 py-3"><Badge variant="secondary">{ORIGENS[c.origem] ?? c.origem}</Badge></td>
                                            <td className="px-5 py-3 text-right font-semibold tabular-nums">{c.logins}</td>
                                            <td className="whitespace-nowrap px-5 py-3 tabular-nums text-muted-foreground">{c.ultimoAcesso ? dataCurta(c.ultimoAcesso) : '—'}</td>
                                            <td className="whitespace-nowrap px-5 py-3 text-muted-foreground tabular-nums">{dataCurta(c.criadoEm)}</td>
                                            <td className="px-5 py-3 text-right">
                                                <GirosPill giros={c.giros} />
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <Button variant="outline" size="sm" onClick={() => abrirBonus(c)}>
                                                    <Gift aria-hidden/>
                                                    Bonificar
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Card>

                        {/* Celular: lista de cartões */}
                        <ul className="space-y-3 md:hidden">
                            {filtrados.map((c) => (
                                <li key={c.id}>
                                    <Card>
                                        <CardContent className="flex items-center justify-between gap-3 p-4">
                                            <div className="min-w-0">
                                                <button type="button" onClick={() => setDetalheDe(c)} className="block max-w-full truncate text-left font-semibold underline-offset-4 hover:underline">
                                                    {c.nome}
                                                </button>
                                                <p className="text-xs text-muted-foreground tabular-nums">{telefoneFormatado(c.telefone)}</p>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <Badge variant="secondary">{ORIGENS[c.origem] ?? c.origem}</Badge>
                                                    <GirosPill giros={c.giros} />
                                                    <span className="text-xs text-muted-foreground">{c.logins} login(s)</span>
                                                </div>
                                            </div>
                                            <Button variant="outline" size="sm" onClick={() => abrirBonus(c)} aria-label={`Bonificar ${c.nome}`}>
                                                <Gift aria-hidden/>
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </main>

            <DetalheClienteAdmin token={token} cliente={detalheDe} onFechar={() => setDetalheDe(null)} />

            {/* Novo cliente */}
            <Dialog open={novoAberto} onOpenChange={setNovoAberto}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Novo cliente</DialogTitle>
                        <DialogDescription>Telefone é a chave. Se já existir, o cadastro é recusado.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={cadastrar} className="grid gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="novo-nome">Nome</Label>
                            <Input id="novo-nome" required minLength={2} maxLength={120} value={novo.nome} onChange={(e) => setNovo({...novo, nome: e.target.value})} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="novo-telefone">Telefone</Label>
                                <Input id="novo-telefone" required inputMode="tel" placeholder="11 99999-9999" value={novo.telefone} onChange={(e) => setNovo({...novo, telefone: somenteDigitos(e.target.value)})} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="novo-giros">Giros iniciais</Label>
                                <Input id="novo-giros" type="number" min={0} max={500} value={novo.giros} onChange={(e) => setNovo({...novo, giros: e.target.value})} />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="novo-email">E-mail (opcional)</Label>
                            <Input id="novo-email" type="email" value={novo.email} onChange={(e) => setNovo({...novo, email: e.target.value})} />
                        </div>
                        {Number(novo.giros) > 0 && (
                            <div className="grid gap-2">
                                <Label htmlFor="novo-motivo">Motivo (opcional)</Label>
                                <Input id="novo-motivo" placeholder="Ex.: cliente da base 2025" value={novo.motivo} onChange={(e) => setNovo({...novo, motivo: e.target.value})} />
                            </div>
                        )}
                        {erroNovo && <p role="alert" className="text-sm font-medium text-destructive">{erroNovo}</p>}
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setNovoAberto(false)}>Cancelar</Button>
                            <Button type="submit" disabled={ocupado}>{ocupado ? 'Salvando...' : 'Cadastrar'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Bonificar */}
            <Dialog open={alvo !== null} onOpenChange={(aberto) => !aberto && setAlvo(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Bonificar {alvo?.nome}</DialogTitle>
                        <DialogDescription>
                            {alvo && <>Saldo atual: <strong className="text-foreground">{alvo.giros ?? 0}</strong> giro(s). O lançamento fica no histórico com o seu nome.</>}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={bonificar} className="grid gap-5">
                        <div className="grid gap-2">
                            <Label htmlFor="bonus-quantidade">Quantidade</Label>
                            <div className="flex items-center gap-3">
                                <Button type="button" variant="outline" size="icon" onClick={() => ajustarBonus(-1)} aria-label="Diminuir">
                                    <Minus aria-hidden/>
                                </Button>
                                <Input
                                    id="bonus-quantidade"
                                    type="number"
                                    min={1}
                                    max={500}
                                    required
                                    value={bonus.quantidade}
                                    onChange={(e) => setBonus({...bonus, quantidade: e.target.value})}
                                    className="h-10 text-center text-lg font-bold tabular-nums"
                                />
                                <Button type="button" variant="outline" size="icon" onClick={() => ajustarBonus(1)} aria-label="Aumentar">
                                    <Plus aria-hidden/>
                                </Button>
                            </div>
                            <div className="flex gap-2">
                                {[1, 5, 10].map((n) => (
                                    <Button key={n} type="button" variant="secondary" size="sm" onClick={() => setBonus({...bonus, quantidade: String(n)})}>
                                        +{n}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="bonus-motivo">Motivo</Label>
                            <Textarea id="bonus-motivo" required minLength={3} maxLength={300} rows={2} placeholder="Ex.: compensação de pedido atrasado" value={bonus.motivo} onChange={(e) => setBonus({...bonus, motivo: e.target.value})} />
                        </div>
                        {erroBonus && <p role="alert" className="text-sm font-medium text-destructive">{erroBonus}</p>}
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={() => setAlvo(null)}>Cancelar</Button>
                            <Button type="submit" disabled={ocupado || quantidadeBonus < 1}>
                                {ocupado ? 'Salvando...' : `Dar ${quantidadeBonus || 0} giro(s)`}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

const Stat = ({icone, rotulo, valor, destaque}: {icone: React.ReactNode; rotulo: string; valor?: number; destaque?: boolean}) => (
    <Card className={destaque ? 'border-accent/40 bg-accent/5' : undefined}>
        <CardContent className="p-4 md:p-5">
            <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {icone}
                {rotulo}
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums md:text-3xl">{valor ?? <Skeleton className="inline-block h-7 w-12 align-middle" />}</p>
        </CardContent>
    </Card>
);

const GirosPill = ({giros}: {giros: number | null}) => {
    if (giros === null) return <span className="text-muted-foreground">—</span>;
    return (
        <span
            className={
                giros > 0
                    ? 'inline-flex min-w-10 justify-center rounded-full bg-accent px-3 py-1 text-sm font-bold tabular-nums text-accent-foreground'
                    : 'inline-flex min-w-10 justify-center rounded-full bg-secondary px-3 py-1 text-sm font-semibold tabular-nums text-muted-foreground'
            }
        >
            {giros}
        </span>
    );
};

const ListaCarregando = () => (
    <div className="space-y-3" aria-label="Carregando cadastros">
        {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
    </div>
);

export default PainelAdmin;
