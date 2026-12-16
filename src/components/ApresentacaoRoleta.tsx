import {useEffect, useRef} from 'react';

type Props = {aberta: boolean; aoFechar: () => void; fixa?: boolean};

const PASSOS = [
    'Digite o telefone do pedido',
    'Veja seus giros disponíveis',
    'Gire e descubra seu prêmio',
];

const ApresentacaoRoleta = ({aberta, aoFechar, fixa = false}: Props) => {
    const aoFecharRef = useRef(aoFechar);
    useEffect(() => {
        aoFecharRef.current = aoFechar;
    }, [aoFechar]);

    useEffect(() => {
        if (!aberta) return;
        const tecla = (e: KeyboardEvent) => {
            if (e.key === 'Escape') aoFecharRef.current();
        };
        window.addEventListener('keydown', tecla);
        // Modo de revisão (?apresentacao=1): o popup fica aberto até fechar à mão.
        const fechamento = fixa ? undefined : window.setTimeout(() => aoFecharRef.current(), 8000);
        return () => {
            window.removeEventListener('keydown', tecla);
            if (fechamento !== undefined) window.clearTimeout(fechamento);
        };
    }, [aberta, fixa]);

    if (!aberta) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="apresentacao-roleta-titulo"
        >
            <div className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-[#fffaf2] px-6 pb-7 pt-8 text-[#1b1412] shadow-2xl">
                <div className="absolute inset-x-0 top-0 h-2 bg-accent"/>

                <p className="rotulo" style={{color: '#c20019'}}>Roleta da casa</p>
                <h2 id="apresentacao-roleta-titulo" className="mt-2 whitespace-nowrap text-center text-[clamp(1.3rem,7.6vw,2.1rem)] leading-[1.02] tracking-tight text-[#1b1412]">
                    Gire e ganhe na <span className="text-[#c20019]">Tico's</span>
                </h2>

                <ol className="mt-6 space-y-4">
                    {PASSOS.map((passo, i) => (
                        <li key={passo} className="flex items-center gap-4">
                            <span
                                className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-full bg-[#c20019] text-sm font-bold text-[#fff6ea]">
                                {i + 1}
                            </span>
                            <span className="whitespace-nowrap text-[1rem] leading-tight text-[#1b1412]">{passo}</span>
                        </li>
                    ))}
                </ol>

                <button
                    type="button"
                    onClick={aoFechar}
                    autoFocus
                    className="btn-acao mt-8 flex min-h-[54px] w-full items-center justify-center rounded-full px-6 text-base font-bold text-white outline-none"
                    style={{animation: 'apresentacao-pulso 2.8s ease-in-out infinite'}}
                >
                    Verificar meus giros
                </button>
                <button
                    type="button"
                    onClick={aoFechar}
                    className="mt-3 w-full text-center text-sm text-[#1b1412]/60 underline underline-offset-4"
                >
                    Agora não
                </button>
            </div>
        </div>
    );
};

export default ApresentacaoRoleta;
