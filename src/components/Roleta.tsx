import {useRef, useState} from 'react';
import {RoletaPrize} from '@/lib/roleta.ts';

interface RoletaProps {
    prizes: RoletaPrize[];
    disabled?: boolean;
    spinDurationMs?: number;
    // Pede o giro ao servidor, que decide o prêmio. A roleta só anima até o segmento devolvido.
    girar: () => Promise<RoletaPrize>;
    // Chamado quando a animação termina.
    onResult?: (prize: RoletaPrize) => void;
    // Chamado se o servidor recusar o giro (ex.: já girou, código expirado).
    onErro?: (erro: unknown) => void;
}

const SIZE = 360;
const CENTER = SIZE / 2;
const RADIUS = SIZE / 2 - 4;
const FULL_TURNS = 6;

const polar = (angleDeg: number, r: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {x: CENTER + r * Math.sin(rad), y: CENTER - r * Math.cos(rad)};
};

const segmentPath = (start: number, end: number) => {
    const from = polar(start, RADIUS);
    const to = polar(end, RADIUS);
    const largeArc = end - start > 180 ? 1 : 0;
    return `M ${CENTER} ${CENTER} L ${from.x} ${from.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${to.x} ${to.y} Z`;
};

const defaultColor = (index: number) =>
    index % 2 === 0 ? 'hsl(var(--accent))' : 'hsl(var(--card))';

const textColor = (index: number) =>
    index % 2 === 0 ? 'hsl(var(--accent-foreground))' : 'hsl(var(--foreground))';

const Roleta = ({prizes, disabled = false, spinDurationMs = 5000, girar, onResult, onErro}: RoletaProps) => {
    const count = prizes.length;
    const slice = 360 / count;
    const [rotation, setRotation] = useState(0);
    const [spinning, setSpinning] = useState(false);
    const [transitionMs, setTransitionMs] = useState(0);
    const rotationRef = useRef(0);

    const spin = async () => {
        if (spinning || disabled || count === 0) return;
        setSpinning(true);

        let winner: RoletaPrize;
        try {
            winner = await girar();
        } catch (erro) {
            setSpinning(false);
            onErro?.(erro);
            return;
        }

        const index = prizes.findIndex((p) => p.id === winner.id);
        if (index < 0) {
            setSpinning(false);
            onErro?.(new Error(`Prêmio desconhecido: ${winner.id}`));
            return;
        }

        // Ângulo final que coloca o centro do segmento vencedor embaixo do ponteiro (topo),
        // com um deslocamento aleatório dentro do segmento para parecer natural.
        const jitter = (Math.random() - 0.5) * slice * 0.6;
        const targetAngle = (((-(index + 0.5) * slice + jitter) % 360) + 360) % 360;

        const current = rotationRef.current;
        const delta = (((targetAngle - (current % 360)) % 360) + 360) % 360;
        const next = current + FULL_TURNS * 360 + delta;

        rotationRef.current = next;
        setTransitionMs(spinDurationMs);
        setRotation(next);

        window.setTimeout(() => {
            setSpinning(false);
            onResult?.(winner);
        }, spinDurationMs);
    };

    return (
        <div className="flex flex-col items-center gap-6">
            <div className="relative" style={{width: 'min(90vw, 360px)', aspectRatio: '1 / 1'}}>
                {/* Ponteiro fixo no topo */}
                <div
                    className="absolute left-1/2 -top-2 -translate-x-1/2 z-10 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[26px] border-l-transparent border-r-transparent border-t-accent drop-shadow"
                    aria-hidden="true"
                />

                <svg
                    viewBox={`0 0 ${SIZE} ${SIZE}`}
                    className="w-full h-full rounded-full shadow-elegant"
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: transitionMs
                            ? `transform ${transitionMs}ms cubic-bezier(0.17, 0.67, 0.12, 0.99)`
                            : 'none',
                    }}
                    role="img"
                    aria-label="Roleta de prêmios"
                >
                    {prizes.map((prize, i) => {
                        const start = i * slice;
                        const end = (i + 1) * slice;
                        const mid = start + slice / 2;
                        const fill = prize.color ?? defaultColor(i);
                        return (
                            <g key={prize.id}>
                                <path d={segmentPath(start, end)} fill={fill} stroke="hsl(var(--border))" strokeWidth="1" />
                                <text
                                    x={CENTER}
                                    y={CENTER - RADIUS * 0.62}
                                    transform={`rotate(${mid} ${CENTER} ${CENTER})`}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    fill={prize.color ? 'hsl(var(--foreground))' : textColor(i)}
                                    fontSize="16"
                                    fontWeight="700"
                                >
                                    {prize.label}
                                </text>
                            </g>
                        );
                    })}
                    <circle cx={CENTER} cy={CENTER} r="22" fill="hsl(var(--background))" stroke="hsl(var(--accent))" strokeWidth="3" />
                </svg>
            </div>

            <button
                type="button"
                onClick={() => void spin()}
                disabled={disabled || spinning || count === 0}
                className="rounded-full bg-accent px-10 py-3 text-lg font-bold text-accent-foreground transition-opacity disabled:opacity-50"
            >
                {spinning ? 'Girando...' : 'Girar roleta'}
            </button>
        </div>
    );
};

export default Roleta;
