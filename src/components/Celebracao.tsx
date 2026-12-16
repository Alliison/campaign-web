import {CSSProperties, useMemo} from 'react';

// Confete para a tela de prêmio. Só CSS: cai em loop enquanto o componente estiver montado (só na tela do prêmio). Respeita "reduzir movimento".
const CORES = ['#f8e000', '#c20019', '#fffaf2', '#ffb703', '#ffffff'];

const aleatorio = (min: number, max: number) => min + Math.random() * (max - min);

const Celebracao = () => {
    const confetes = useMemo(
        () =>
            Array.from({length: 46}, (_, i) => ({
                id: i,
                x: aleatorio(0, 100),
                atraso: aleatorio(0, 1.2),
                duracao: aleatorio(2.8, 4.4),
                tamanho: aleatorio(6, 11),
                cor: CORES[i % CORES.length],
                redondo: i % 3 === 0,
            })),
        [],
    );

    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden celebracao">
            {confetes.map((c) => (
                <span
                    key={c.id}
                    className="absolute top-0 block"
                    style={{
                        left: `${c.x}%`,
                        width: c.tamanho,
                        height: c.tamanho * (c.redondo ? 1 : 1.8),
                        borderRadius: c.redondo ? '50%' : '2px',
                        background: c.cor,
                        animation: `confete-cair ${c.duracao}s ease-in ${c.atraso}s infinite both`,
                    } as CSSProperties}
                />
            ))}
        </div>
    );
};

export default Celebracao;
