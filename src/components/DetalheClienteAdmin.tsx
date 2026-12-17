import {useEffect, useState} from 'react';
import {MapPin} from 'lucide-react';
import {Badge} from '@/components/ui/badge';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Skeleton} from '@/components/ui/skeleton';
import {AcessoRoleta, ClienteAdmin, DetalheAcessos, roletaApi} from '@/lib/roletaApi.ts';
import {aparelho} from '@/lib/aparelho.ts';

interface Props {
    token: string;
    cliente: ClienteAdmin | null;
    onFechar: () => void;
}

const dataHora = (iso: string | null) =>
    iso
        ? new Date(iso).toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'})
        : '—';


const localTexto = (a: AcessoRoleta) => {
    if (a.geoStatus === 'ip' && a.latitude !== null && a.longitude !== null) {
        const link = `https://www.google.com/maps?q=${a.latitude},${a.longitude}`;
        return (
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                <MapPin className="h-3.5 w-3.5" aria-hidden/>
                {`Cidade aproximada pelo IP${a.distanciaLojaM !== null ? ` · ${a.distanciaLojaM >= 1000 ? `${(a.distanciaLojaM / 1000).toFixed(1)} km` : `${a.distanciaLojaM} m`} da loja` : ''}`}
            </a>
        );
    }
    if (a.geoStatus === 'negada') return <span className="text-muted-foreground">Localização negada</span>;
    if (a.geoStatus !== 'ok' || a.latitude === null || a.longitude === null) return <span className="text-muted-foreground">Sem localização</span>;
    const link = `https://www.google.com/maps?q=${a.latitude},${a.longitude}`;
    return (
        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
            <MapPin className="h-3.5 w-3.5" aria-hidden/>
            {a.distanciaLojaM !== null ? `${a.distanciaLojaM >= 1000 ? `${(a.distanciaLojaM / 1000).toFixed(1)} km` : `${a.distanciaLojaM} m`} da loja` : 'Ver no mapa'}
        </a>
    );
};

const DetalheClienteAdmin = ({token, cliente, onFechar}: Props) => {
    const [detalhe, setDetalhe] = useState<DetalheAcessos | null>(null);
    const [erro, setErro] = useState<string | null>(null);

    useEffect(() => {
        if (!cliente) return;
        setDetalhe(null);
        setErro(null);
        roletaApi
            .detalheClienteAdmin(token, cliente.id)
            .then(setDetalhe)
            .catch((err) => setErro(err instanceof Error ? err.message : 'Não foi possível carregar o histórico.'));
    }, [token, cliente]);

    return (
        <Dialog open={cliente !== null} onOpenChange={(aberto) => !aberto && onFechar()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{cliente?.nome}</DialogTitle>
                    <DialogDescription>Histórico de logins e acessos à roleta</DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Resumo rotulo="Logins" valor={cliente?.logins ?? 0} />
                    <Resumo rotulo="Último login" valor={dataHora(cliente?.ultimoLogin ?? null)} pequeno />
                    <Resumo rotulo="Acessos" valor={cliente?.acessos ?? 0} />
                    <Resumo rotulo="Último acesso" valor={dataHora(cliente?.ultimoAcesso ?? null)} pequeno />
                </div>

                {erro && <p role="alert" className="text-sm font-medium text-destructive">{erro}</p>}
                {!erro && !detalhe && <Skeleton className="h-40 w-full rounded-xl" />}

                {detalhe && (
                    <>
                        <section className="space-y-2">
                            <h3 className="text-sm font-semibold">Logins recentes</h3>
                            {detalhe.logins.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Nenhum login ainda.</p>
                            ) : (
                                <ul className="flex flex-wrap gap-2">
                                    {detalhe.logins.map((l) => (
                                        <li key={l}><Badge variant="secondary" className="tabular-nums">{dataHora(l)}</Badge></li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="space-y-2">
                            <h3 className="text-sm font-semibold">Acessos recentes</h3>
                            {detalhe.acessos.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Nenhum acesso registrado ainda.</p>
                            ) : (
                                <ul className="divide-y divide-border rounded-xl border border-border">
                                    {detalhe.acessos.map((a) => (
                                        <li key={a.criadoEm} className="grid gap-1 p-3 text-sm sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-4">
                                            <span className="tabular-nums text-muted-foreground">{dataHora(a.criadoEm)}</span>
                                            <span className="font-medium">{aparelho(a.userAgent)}</span>
                                            <span className="text-xs text-muted-foreground tabular-nums">IP {a.ip ?? '—'}</span>
                                            <span className="text-xs sm:col-span-3">{localTexto(a)}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <p className="pt-2 text-[11px] text-muted-foreground">
                                Localização aproximada por IP: <a href="https://db-ip.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">IP Geolocation by DB-IP</a>
                            </p>
                        </section>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};

const Resumo = ({rotulo, valor, pequeno}: {rotulo: string; valor: string | number; pequeno?: boolean}) => (
    <div className="rounded-xl border border-border bg-secondary/30 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{rotulo}</p>
        <p className={pequeno ? 'mt-1 text-sm font-semibold tabular-nums' : 'mt-1 text-2xl font-bold tabular-nums'}>{valor}</p>
    </div>
);

export default DetalheClienteAdmin;
