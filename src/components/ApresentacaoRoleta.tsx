import {useEffect} from 'react';

type Props = {aberta: boolean; aoFechar: () => void};

const ApresentacaoRoleta = ({aberta, aoFechar}: Props) => {
    useEffect(() => {
        if (!aberta) return;
        const tecla = (e: KeyboardEvent) => {
            if (e.key === 'Escape') aoFechar();
        };
        window.addEventListener('keydown', tecla);
        return () => window.removeEventListener('keydown', tecla);
    }, [aberta, aoFechar]);

    if (!aberta) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="apresentacao-roleta-titulo"
        >
            <div className="w-full max-w-sm rounded-2xl bg-card p-6 text-card-foreground shadow-xl">
                <h2 id="apresentacao-roleta-titulo" className="mt-1 text-2xl font-bold">
                    Gire e ganhe na Tico's
                </h2>
                <ol className="mt-4 space-y-3 text-sm text-muted-foreground">
                    <li>1. Confirme seus dados.</li>
                    <li>2. Digite o código que enviamos para o seu e-mail.</li>
                    <li>3. Gire a roleta e veja o seu prêmio.</li>
                </ol>
                <button
                    type="button"
                    onClick={aoFechar}
                    autoFocus
                    className="mt-6 w-full rounded-full bg-accent px-4 py-3 font-semibold text-accent-foreground"
                >
                    Vamos girar
                </button>
            </div>
        </div>
    );
};

export default ApresentacaoRoleta;
