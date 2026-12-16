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

// Cada fatia é uma fatia de pizza: massa na borda, molho de tomate ou queijo por dentro, e coberturas.
const TOMATE = '#b8141f';
const QUEIJO = '#f6c945';
const MASSA = '#d28a3e';
const MASSA_BORDA = '#8a4a1a';
const LARGURA_MASSA = 16;
// Posição das coberturas: [fração do raio interno, fração da largura da fatia].
const COBERTURAS: [number, number][] = [
    [0.3, -0.25],
    [0.52, 0.2],
    [0.74, -0.05],
    [0.42, 0.32],
    [0.66, -0.34],
];

const bandaPath = (start: number, end: number, rExterno: number, rInterno: number) => {
    const a = polar(start, rExterno);
    const b = polar(end, rExterno);
    const c = polar(end, rInterno);
    const d = polar(start, rInterno);
    const largeArc = end - start > 180 ? 1 : 0;
    return `M ${a.x} ${a.y} A ${rExterno} ${rExterno} 0 ${largeArc} 1 ${b.x} ${b.y} L ${c.x} ${c.y} A ${rInterno} ${rInterno} 0 ${largeArc} 0 ${d.x} ${d.y} Z`;
};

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
                    <defs>
                        {prizes.map((prize, i) =>
                            prize.foto ? (
                                <clipPath key={prize.id} id={`fatia-${i}`}>
                                    <path d={segmentPath(i * slice, (i + 1) * slice)} />
                                </clipPath>
                            ) : null,
                        )}
                    </defs>
                    {prizes.map((prize, i) => {
                        const start = i * slice;
                        const end = (i + 1) * slice;
                        const mid = start + slice / 2;
                        const queijo = i % 2 === 1;
                        const recheio = prize.color ?? (queijo ? QUEIJO : TOMATE);
                        const rInterno = RADIUS - LARGURA_MASSA;
                        return (
                            <g key={prize.id}>
                                <path d={segmentPath(start, end)} fill={recheio} stroke="#fffaf2" strokeWidth="2" />
                                <path d={bandaPath(start, end, RADIUS, rInterno)} fill={MASSA} stroke={MASSA_BORDA} strokeWidth="1" />
                                {COBERTURAS.map(([fr, fa], k) => {
                                    const p = polar(mid + fa * slice * 0.5, rInterno * fr);
                                    return queijo ? (
                                        <ellipse
                                            key={k}
                                            cx={p.x}
                                            cy={p.y}
                                            rx="7"
                                            ry="4"
                                            fill="#2e7d32"
                                            transform={`rotate(${mid + k * 37} ${p.x} ${p.y})`}
                                        />
                                    ) : (
                                        <circle key={k} cx={p.x} cy={p.y} r="10" fill="#7d0d16" stroke="#4a0509" strokeWidth="1.5" />
                                    );
                                })}
                                {prize.foto && (
                                    <>
                                        <image
                                            href={prize.foto}
                                            x={0}
                                            y={0}
                                            width={SIZE}
                                            height={SIZE}
                                            preserveAspectRatio="xMidYMid slice"
                                            clipPath={`url(#fatia-${i})`}
                                        />
                                        <path d={segmentPath(start, end)} fill="none" stroke="#fffaf2" strokeWidth="2" />
                                    </>
                                )}
                            </g>
                        );
                    })}
                    <circle cx={CENTER} cy={CENTER} r="22" fill="#fffaf2" stroke="#8a4a1a" strokeWidth="3" />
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
