import {useState} from 'react';
import {Link} from 'react-router-dom';
import Roleta from '@/components/Roleta';
import {ROLETA_PRIZES, RoletaPrize} from '@/lib/roleta.ts';
import logo from '@/assets/logo-impacto-telecom.svg';

const RoletaPage = () => {
    const [result, setResult] = useState<RoletaPrize | null>(null);

    // Limite de uma participação por visita, só na interface.
    // Para valer de verdade, o backend precisa registrar e recusar giros repetidos.
    const hasSpun = result !== null;

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-8 p-6">
            <img src={logo} alt="Impacto Telecom" className="h-10" />

            <div className="text-center">
                <h1 className="text-3xl md:text-4xl font-bold">
                    Gire a <span className="text-accent">roleta</span>
                </h1>
                <p className="text-muted-foreground mt-2">Veja o que você ganhou nesta campanha.</p>
            </div>

            <Roleta prizes={ROLETA_PRIZES} disabled={hasSpun} onResult={setResult} />

            {result && (
                <div className="rounded-2xl border-2 border-accent bg-card px-6 py-4 text-center shadow-elegant">
                    <p className="text-sm text-muted-foreground">Seu prêmio</p>
                    <p className="text-2xl font-bold text-accent">{result.label}</p>
                </div>
            )}

            <Link to="/" className="text-sm text-muted-foreground underline underline-offset-4">
                Voltar para a campanha
            </Link>
        </div>
    );
};

export default RoletaPage;
