import {CSSProperties, RefObject, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
    ANOTA_URL,
    AVALIACOES,
    AVALIACOES_URL,
    CASA_ITENS,
    DISTRIBUICAO_NOTAS,
    ESFIHAS,
    FRASES_CLIENTES,
    MAPA_EMBED_URL,
    MAPS_URL,
    ROTA_URL,
    PERGUNTAS,
    REDES,
    SABORES_SALGADOS_DESTAQUE,
    SABORES_SALGADOS_EXTRA,
    TELEFONE_HREF,
    WHATSAPP_DUVIDA_URL,
    WHATSAPP_URL,
} from '@/lib/ticos.ts';
import {estadoDaLoja} from '@/lib/horario.ts';
import logo from '@/assets/logo-ticos.webp';

// No iPhone o ícone usa o canto contínuo (squircle) dos ícones do sistema Apple.
const ehIphone = typeof navigator !== 'undefined' && /iPhone|iPod/.test(navigator.userAgent);

// Estado de abertura ao vivo, atualizado a cada minuto (como o horario.js).
function useEstadoLoja() {
    const [estado, setEstado] = useState(() => estadoDaLoja());
    useEffect(() => {
        const id = window.setInterval(() => setEstado(estadoDaLoja()), 60000);
        return () => window.clearInterval(id);
    }, []);
    return estado;
}

// A fumaça é um canvas sem biblioteca (fumaca.js). Carrega uma vez, depois do mount.
function useFumaca() {
    useEffect(() => {
        if (document.querySelector('script[data-fumaca]')) return;
        const script = document.createElement('script');
        script.src = '/ticos/fumaca.js';
        script.defer = true;
        script.dataset.fumaca = '1';
        document.body.appendChild(script);
    }, []);
}

const Estrelas = ({quantidade, rotulo}: { quantidade: number; rotulo: string }) => (
    <div className="estrelas" aria-label={rotulo}>
        {Array.from({length: 5}, (_, i) => (
            <svg key={i} style={i >= quantidade ? {opacity: 0.55} : undefined}>
                <use href="#estrela"/>
            </svg>
        ))}
    </div>
);

const GoogleLogo = () => (
    <svg className="g-logo" viewBox="0 0 48 48" aria-label="Avaliação do Google" role="img">
        <path fill="#EA4335"
              d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.2C12.5 13.6 17.8 9.5 24 9.5z"/>
        <path fill="#4285F4"
              d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.1z"/>
        <path fill="#FBBC05"
              d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.2C1 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.1z"/>
        <path fill="#34A853"
              d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/>
    </svg>
);

const Selo = () => (
    <div className="selo" aria-hidden="true">
        <svg viewBox="0 0 120 120">
            <defs>
                <path id="selo-circulo" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0"/>
            </defs>
            <text>
                <textPath href="#selo-circulo" textLength="292" lengthAdjust="spacing">
                    NOTA NO GOOGLE ✦ 1.912 AVALIAÇÕES ✦
                </textPath>
            </text>
        </svg>
        <strong>
            4,5<small>★</small>
        </strong>
    </div>
);

const Abertura = () => {
    useFumaca();
    return (
        <section className="abertura" id="abertura">
            <div className="moldura abertura-grade">
                <div className="abertura-txt">
                    <h1>
                        <span className="rotulo">A Melhor Pizzaria e Esfiharia em Atibaia</span>
                        A pizza que você <em>confia</em>
                    </h1>
                    <p className="so-mobile abertura-curta">Salão em Alvinópolis · delivery</p>
                    <div className="acoes">
                        <a className="btn btn-acao" href={ANOTA_URL} target="_blank" rel="noopener">
                            Ver cardápio e pedir
                        </a>
                        <a className="btn btn-linha" href={WHATSAPP_URL} target="_blank" rel="noopener">
                            WhatsApp
                        </a>
                    </div>
                    <ul className="numeros">
                        <li>
                            <strong>4,5 ★</strong>
                            <span>nota no Google</span>
                        </li>
                        <li>
                            <strong>1.912</strong>
                            <span>avaliações de clientes</span>
                        </li>
                        <li>
                            <strong>150+</strong>
                            <span>sabores de pizza e esfiha</span>
                        </li>
                        <li>
                            <strong>Delivery</strong>
                            <span>entrega própria em Atibaia</span>
                        </li>
                    </ul>
                </div>

                <div className="abertura-arte">
                    <figure className="arco">
                        <img
                            src="/ticos/assets/fotos/forno-lenha-pizzas-1600.webp"
                            srcSet="/ticos/assets/fotos/forno-lenha-pizzas-800.webp 800w, /ticos/assets/fotos/forno-lenha-pizzas-1600.webp 1600w"
                            sizes="(min-width:900px) 46vw, 100vw"
                            width={1600}
                            height={1200}
                            alt="Pizzas assando no forno a lenha da Tico's"
                            fetchPriority="high"
                        />
                        <canvas id="fumaca" aria-hidden="true"/>
                    </figure>
                    <figure className="polaroide so-desktop">
                        <img
                            src="/ticos/assets/fotos/pizza-doce-close-800.webp"
                            width={800}
                            height={800}
                            loading="lazy"
                            alt="Pizza doce com morangos e chocolate branco"
                        />
                        <figcaption>e tem doce também!</figcaption>
                    </figure>
                    <Selo/>
                </div>
            </div>
        </section>
    );
};

const Faixa = () => (
    <div className="faixa" aria-label="Frases de clientes no Google">
        <div className="faixa-trilho">
            <ul>
                {FRASES_CLIENTES.map((frase) => (
                    <li key={frase}>{frase}</li>
                ))}
            </ul>
            <ul aria-hidden="true">
                {FRASES_CLIENTES.map((frase) => (
                    <li key={`${frase}-2`}>{frase}</li>
                ))}
            </ul>
        </div>
    </div>
);

// Mostra só os itens que cabem inteiros na altura disponível. Quando a lista não cabe,
// a função devolve true (há itens escondidos). O celular não tem altura fixa: lá tudo cabe.
function useListaQueCabe(ref: RefObject<HTMLUListElement>, expandida: boolean) {
    const [cortada, setCortada] = useState(false);
    useLayoutEffect(() => {
        const ul = ref.current;
        if (!ul) return;
        const ajustar = () => {
            const itens = Array.from(ul.children) as HTMLElement[];
            itens.forEach((li) => {
                li.hidden = false;
            });
            if (expandida) {
                setCortada(false);
                return;
            }
            const topo = ul.getBoundingClientRect().top;
            const altura = ul.clientHeight;
            let cabe = itens.length;
            for (let i = 0; i < itens.length; i++) {
                if (itens[i].getBoundingClientRect().bottom - topo > altura) {
                    cabe = i;
                    break;
                }
            }
            itens.forEach((li, i) => {
                li.hidden = i >= cabe;
            });
            setCortada(cabe < itens.length);
        };
        ajustar();
        const observador = new ResizeObserver(ajustar);
        observador.observe(ul);
        return () => observador.disconnect();
    }, [ref, expandida]);
    return cortada;
}

const CardCaprichada = () => {
    const [expandida, setExpandida] = useState(false);
    const ref = useRef<HTMLUListElement>(null);
    const cortada = useListaQueCabe(ref, expandida);
    const itens = [...SABORES_SALGADOS_DESTAQUE, ...SABORES_SALGADOS_EXTRA];
    return (
        <div className="item texto">
            <div className="item-corpo">
                <p className="rotulo rotulo-deslocado">Hoje eu quero uma caprichada</p>
                <h3>Muito recheio</h3>
                <ul ref={ref} className={`sabores sabores-pizza lista-cabe${expandida ? ' expandida' : ''}`}>
                    {itens.map((s) => (
                        <li key={s.nome}>
                            {s.nome} <span>{s.ingredientes}</span>
                        </li>
                    ))}
                </ul>
                {(cortada || expandida) && (
                    <button type="button" className="seta seta-botao" onClick={() => setExpandida((v) => !v)}>
                        {expandida ? 'Ver menos' : 'Ver todos'}
                    </button>
                )}
            </div>
        </div>
    );
};

const CardEsfihas = () => {
    const ref = useRef<HTMLUListElement>(null);
    useListaQueCabe(ref, false);
    return (
        <div className="item texto">
            <div className="item-corpo">
                <p className="rotulo">Esfihas</p>
                <h3>Abertas, com recheio à vista</h3>
                <ul ref={ref} className="sabores lista-cabe">
                    {ESFIHAS.map((e) => (
                        <li key={e.nome}>
                            {e.nome} <span>{e.ingredientes}</span>
                        </li>
                    ))}
                </ul>
                <a className="seta seta-botao" href={ANOTA_URL} target="_blank" rel="noopener">
                    Ver todos
                </a>
            </div>
        </div>
    );
};

const Cardapio = () => {
    return (
        <section className="secao papel" id="cardapio">
            <div className="moldura">
                <div className="secao-cab">
                    <div>
                        <p className="rotulo">o cardápio de 2026</p>
                        <h2>Tem sabor para cada tipo de fome</h2>
                    </div>
                </div>

                <div className="vitrine">
                    <a className="item destaque" href={ANOTA_URL} target="_blank" rel="noopener">
                        <figure>
                            <img
                                src="/ticos/assets/fotos/pizza-parma-800.webp"
                                srcSet="/ticos/assets/fotos/pizza-parma-800.webp 800w, /ticos/assets/fotos/pizza-parma-1600.webp 1600w"
                                sizes="(min-width:900px) 62vw, 80vw"
                                width={800}
                                height={530}
                                loading="lazy"
                                alt="Pizza Parma com rúcula, tomate seco e presunto parma"
                            />
                        </figure>
                        <div className="item-corpo">
                            <p className="rotulo">Os tops da Tico's</p>
                            <h3>As mais amadas da casa</h3>
                            <p>
                                Costela II com barbecue e pimenta biquinho, Parma com búfala e rúcula, Frango Supreme e
                                Camarão com lagostim.
                            </p>
                            <span className="seta">Saiba mais</span>
                        </div>
                    </a>

                    <a className="item" href={ANOTA_URL} target="_blank" rel="noopener">
                        <figure>
                            <img
                                src="/ticos/assets/fotos/pizza-forno-lenha-800.webp"
                                width={800}
                                height={600}
                                loading="lazy"
                                alt="Pizza na pá, em frente ao forno a lenha"
                            />
                        </figure>
                        <div className="item-corpo">
                            <p className="rotulo">Mais pedidas</p>
                            <h3>As que mais saem, toda noite</h3>
                            <p>Calabresa, Portuguesa, Frango com requeijão Scala, Marguerita e a À moda do Tico's.</p>
                            <span className="seta">Saiba mais</span>
                        </div>
                    </a>

                    <CardCaprichada/>

                    <a className="item" href={ANOTA_URL} target="_blank" rel="noopener">
                        <figure>
                            <img
                                src="/ticos/assets/fotos/pizza-chocolate-morango-800.webp"
                                width={800}
                                height={728}
                                loading="lazy"
                                alt="Pizza doce de chocolate com morangos"
                            />
                        </figure>
                        <div className="item-corpo">
                            <p className="rotulo">Hoje eu mereço</p>
                            <h3>Pizzas doces</h3>
                            <p>
                                Festa do Morango, Ferrero Rocher, Romeu e Julieta, Kit Kat e Churros. Para fechar a noite.
                            </p>
                            <span className="seta">Saiba mais</span>
                        </div>
                    </a>

                    <CardEsfihas/>

                    <a className="item largo" href={ANOTA_URL} target="_blank" rel="noopener">
                        <figure>
                            <img
                                src="/ticos/assets/fotos/pizza-borda-esfiha-800.webp"
                                width={800}
                                height={600}
                                loading="lazy"
                                alt="Pizza com borda em formato de esfiha"
                            />
                        </figure>
                        <div className="item-corpo">
                            <p className="rotulo">As surpresas Tico's</p>
                            <h3>As que ninguém espera encontrar</h3>
                            <p>Lasanha à bolonhesa, Estrogonofe de frango, Temaki e Nordestina, em pizza.</p>
                            <span className="seta">Saiba mais</span>
                        </div>
                    </a>
                </div>

                <div className="vitrine-pe">
                    <a className="btn btn-acao btn-pulsa" href={ANOTA_URL} target="_blank" rel="noopener">
                        Abrir o cardápio completo
                    </a>
                </div>
            </div>
        </section>
    );
};

// Rotação das fotos da seção: só anda enquanto a seção está em foco e volta ao primeiro
// item quando sai da tela, para que a primeira história seja sempre a primeira a ser vista.
const Casa = () => {
    const [ativo, setAtivo] = useState(0);
    const [emFoco, setEmFoco] = useState(false);
    const secaoRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const secao = secaoRef.current;
        if (!secao) return;
        const observador = new IntersectionObserver(
            ([entrada]) => setEmFoco(entrada.isIntersecting && entrada.intersectionRatio >= 0.5),
            {threshold: [0, 0.5]},
        );
        observador.observe(secao);
        return () => observador.disconnect();
    }, []);

    // Cada item fica 5 segundos. Trocar de item (inclusive por clique) reinicia a contagem.
    useEffect(() => {
        if (!emFoco) {
            setAtivo(0);
            return;
        }
        const id = window.setTimeout(() => setAtivo((v) => (v + 1) % CASA_ITENS.length), 5000);
        return () => window.clearTimeout(id);
    }, [emFoco, ativo]);

    return (
        <section className="secao" id="casa" ref={secaoRef}>
            <div className="moldura">
                <div className="secao-cab casa-cab">
                    <div>
                        <p className="rotulo">a casa</p>
                        <h2>A pizzaria de referência da cidade</h2>
                    </div>
                </div>

                <div className="casa">
                    <div className="casa-fotos">
                        <figure className="casa-foto" aria-hidden="true">
                            {CASA_ITENS.map((item, i) => (
                                <img
                                    key={item.titulo}
                                    className={i === ativo ? 'on' : undefined}
                                    src={item.foto}
                                    width={800}
                                    height={800}
                                    loading="lazy"
                                    alt=""
                                />
                            ))}
                        </figure>
                        <figure className="polaroide pizzaiolo">
                            <img
                                src="/ticos/assets/fotos/pizzaiolo-800.webp"
                                width={800}
                                height={1069}
                                loading="lazy"
                                alt="Pizzaiolo da Tico's, sorrindo, com uma pizza de borda recheada"
                            />
                            <figcaption>quem abre a massa</figcaption>
                        </figure>
                    </div>

                    <div className="casa-lista">
                        {CASA_ITENS.map((item, i) => (
                            <details key={item.titulo} open={ativo === i}>
                                <summary
                                    onClick={(e) => {
                                        // Sempre um aberto por vez: o clique troca o item, não fecha.
                                        e.preventDefault();
                                        setAtivo(i);
                                    }}
                                >
                                    {item.titulo}
                                    {emFoco && i === ativo && <span className="casa-progresso" aria-hidden="true"/>}
                                </summary>
                                <div className="txt">
                                    <img src={item.foto} width={800} height={600} loading="lazy" alt=""/>
                                    <p>{item.texto}</p>
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

const Avaliacoes = () => (
    <section className="secao avaliacoes" id="avaliacoes">
        <div className="moldura">
            <div className="notas">
                <div className="placar">
                    <p className="rotulo">quem come, conta</p>
                    <h2>A casa vista por quem janta nela</h2>
                    <div className="placar-nota">
                        <strong>4,5</strong>
                        <div>
                            <Estrelas quantidade={4} rotulo="4,5 de 5 estrelas"/>
                            <span>1.912 avaliações no Google</span>
                        </div>
                    </div>
                    <ul className="barras" aria-label="Distribuição das notas">
                        {DISTRIBUICAO_NOTAS.map((d) => (
                            <li key={d.nota}>
                                <span>{d.nota}</span>
                                <i style={{['--p' as string]: `${d.percentual}%`} as CSSProperties}/>
                                <span>{d.quantidade.toLocaleString('pt-BR')}</span>
                            </li>
                        ))}
                    </ul>
                    <a className="seta" href={AVALIACOES_URL} target="_blank" rel="noopener">
                        Ver todas no Google
                    </a>
                </div>

                <div className="depoimentos">
                    {AVALIACOES.map((a) => (
                        <figure key={a.autor} className="g-review">
                            <figcaption>
                                <span className="g-avatar" style={{['--cor' as string]: a.cor} as CSSProperties} aria-hidden="true">
                                    {a.inicial}
                                </span>
                                <span className="g-quem">
                                    <b>{a.autor}</b>
                                    <span className="g-meta">
                                        <Estrelas quantidade={5} rotulo="5 estrelas"/> {a.tempo}
                                    </span>
                                </span>
                                <GoogleLogo/>
                            </figcaption>
                            <blockquote>{a.texto}</blockquote>
                        </figure>
                    ))}
                </div>
            </div>
        </div>
    </section>
);

const MiniMapa = () => (
    <div className="mini-mapa">
        <iframe src={MAPA_EMBED_URL} title="Mapa da Tico's Pizzaria" loading="lazy" tabIndex={-1}/>
        <a
            className="mini-mapa-cobertura"
            href={ROTA_URL}
            target="_blank"
            rel="noopener"
            aria-label="Ver a rota até a Tico's Pizzaria no Google Maps"
        >
            <span className="mini-mapa-cta">Ver rota →</span>
        </a>
    </div>
);

const Perguntas = () => {
    // Uma resposta aberta por vez: abrir uma fecha as demais; clicar na aberta a fecha.
    const [aberta, setAberta] = useState<number | null>(null);
    const secaoRef = useRef<HTMLElement>(null);
    const espacoRef = useRef<HTMLDivElement>(null);
    const cabRef = useRef<HTMLDivElement>(null);
    const [fixo, setFixo] = useState<{left: number; width: number; top: number} | null>(null);
    const [alturaCab, setAlturaCab] = useState(0);

    // O título fica fixo no topo enquanto a seção de perguntas estiver na tela.
    useLayoutEffect(() => {
        const atualiza = () => {
            const secao = secaoRef.current;
            const espaco = espacoRef.current;
            const cab = cabRef.current;
            if (!secao || !espaco || !cab) return;
            const altura = cab.offsetHeight;
            setAlturaCab(altura);
            const barra = document.querySelector('.topo')?.getBoundingClientRect().bottom ?? 0;
            const top = barra + 12;
            const sec = secao.getBoundingClientRect();
            const cabe = sec.top <= top && sec.bottom >= top + altura;
            if (cabe) {
                const r = espaco.getBoundingClientRect();
                setFixo({left: r.left, width: r.width, top});
            } else {
                setFixo(null);
            }
        };
        atualiza();
        window.addEventListener('scroll', atualiza, {passive: true});
        window.addEventListener('resize', atualiza);
        return () => {
            window.removeEventListener('scroll', atualiza);
            window.removeEventListener('resize', atualiza);
        };
    }, []);

    return (
        <section className="secao" id="perguntas" ref={secaoRef}>
            <div className="moldura perguntas">
                <div ref={espacoRef} className="perguntas-espaco" style={{minHeight: alturaCab || undefined}}>
                    <div
                        ref={cabRef}
                        className={`secao-cab perguntas-cab${fixo ? ' fixo' : ''}`}
                        style={fixo ? {position: 'fixed', top: fixo.top, left: fixo.left, width: fixo.width} : undefined}
                    >
                        <div>
                            <p className="rotulo">perguntas frequentes</p>
                            <h2>Tire suas dúvidas</h2>
                        </div>
                    </div>
                </div>

                <div className="faq">
                    {PERGUNTAS.map((p, i) => (
                        <details key={p.pergunta} open={aberta === i}>
                            <summary
                                onClick={(e) => {
                                    e.preventDefault();
                                    setAberta(aberta === i ? null : i);
                                }}
                            >
                                {p.pergunta}
                            </summary>
                            {p.tabela ? (
                                <dl className="faq-tabela">
                                    {p.tabela.map(([dia, hora]) => (
                                        <div key={dia}>
                                            <dt>{dia}</dt>
                                            <dd>{hora}</dd>
                                        </div>
                                    ))}
                                </dl>
                            ) : (
                                <p>
                                    {p.resposta.map((trecho, j) =>
                                        typeof trecho === 'string' ? (
                                            <span key={j}>{trecho}</span>
                                        ) : (
                                            <a
                                                key={j}
                                                href={trecho.url}
                                                target="_blank"
                                                rel="noopener"
                                                className="resposta-link"
                                            >
                                                {trecho.texto}
                                            </a>
                                        ),
                                    )}
                                </p>
                            )}
                            {p.mapa && (
                                <div className="faq-mapa">
                                    <figure className="faq-fachada">
                                        <img
                                            src="/ticos/assets/fotos/fachada-noite-800.webp"
                                            width={800}
                                            height={600}
                                            loading="lazy"
                                            alt="Fachada da Tico's Pizzaria à noite, com a coroa e o T iluminados"
                                        />
                                    </figure>
                                    <MiniMapa/>
                                </div>
                            )}
                        </details>
                    ))}
                </div>

                <p className="nota-mao perguntas-duvida so-desktop">
                    Ficou com dúvida?{' '}
                    <a href={WHATSAPP_DUVIDA_URL} target="_blank" rel="noopener">
                        chama no WhatsApp
                    </a>
                </p>
            </div>
        </section>
    );
};

const OndeEstamos = () => {
    const estado = useEstadoLoja();
    return (
        <section className="secao papel" id="onde">
            <div className="moldura">
                <div className="secao-cab">
                    <div>
                        <p className="rotulo">onde estamos</p>
                        <h2>A coroa acesa no alto do Alvinópolis</h2>
                    </div>
                </div>

                <div className="onde">
                    <figure>
                        <img
                            src="/ticos/assets/fotos/fachada-noite-1600.webp"
                            srcSet="/ticos/assets/fotos/fachada-noite-800.webp 800w, /ticos/assets/fotos/fachada-noite-1600.webp 1600w"
                            sizes="(min-width:900px) 70vw, 100vw"
                            width={1600}
                            height={900}
                            loading="lazy"
                            alt="Fachada da Tico's Pizzaria à noite, com a coroa e o T iluminados"
                        />
                    </figure>

                    <dl className="ficha">
                        <div>
                            <dt>Endereço</dt>
                            <dd>
                                Rua Yunes Demétrio Sabbag, 244
                                <br/>
                                Jardim Alvinópolis, Atibaia — SP
                                <br/>
                                <a href={MAPS_URL} target="_blank" rel="noopener">
                                    Abrir no mapa
                                </a>
                            </dd>
                        </div>
                        <div>
                            <dt>Horário</dt>
                            <dd>
                                <div className="horas">
                                    <span>Seg a qui e dom</span>
                                    <span>18h às 22h45</span>
                                    <span>Sex e sáb</span>
                                    <span>18h às 23h45</span>
                                </div>
                                <p className="status">
                                    <span className="pulso" data-aberta={estado.aberta ? '1' : '0'}/>
                                    <span>{estado.texto}</span>
                                </p>
                            </dd>
                        </div>
                        <div>
                            <dt>Pedidos</dt>
                            <dd>
                                <a href={WHATSAPP_URL} target="_blank" rel="noopener">
                                    WhatsApp (11) 91354-2015
                                </a>
                                <br/>
                                <a href={TELEFONE_HREF}>Telefone (11) 4411-3420</a>
                            </dd>
                        </div>
                        <div>
                            <dt className="so-desktop">Redes</dt>
                            <dd className="redes so-desktop">
                                {REDES.map((r) => (
                                    <a key={r.nome} href={r.url} target="_blank" rel="noopener">
                                        {r.nome}
                                    </a>
                                ))}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </section>
    );
};

const ChamadaFinal = () => (
    <section className="final">
        <div className="moldura">
            <div className="final-txt">
                <h2>
                    Já sabe o sabor?
                    <br/>
                    <em>O forno já está aceso</em>
                </h2>
                <div className="acoes">
                    <a className="btn btn-acao" href={ANOTA_URL} target="_blank" rel="noopener">
                        Pedir pelo cardápio online
                    </a>
                    <a className="btn btn-linha" href={WHATSAPP_URL} target="_blank" rel="noopener">
                        WhatsApp
                    </a>
                </div>
            </div>
            <img
                className="final-pizza"
                src="/ticos/assets/fotos/pizza-doce-sabores-800.webp"
                width={800}
                height={652}
                loading="lazy"
                alt=""
                aria-hidden="true"
            />
        </div>
    </section>
);

// Barra de pedido fixa embaixo, na zona do polegar, sempre visível no celular.
const BarraPedido = () => (
    <div className="barra-pedido">
        <a className="btn btn-acao" href={ANOTA_URL} target="_blank" rel="noopener">
            Peça agora
        </a>
        <a className="btn btn-linha" href={WHATSAPP_URL} target="_blank" rel="noopener" aria-label="Pedir pelo WhatsApp">
            WhatsApp
        </a>
    </div>
);

const Home = () => {
    const estado = useEstadoLoja();
    return (
        <>
            <svg width="0" height="0" style={{position: 'absolute'}} aria-hidden="true">
                <symbol id="estrela" viewBox="0 0 20 20">
                    <path
                        fill="currentColor"
                        d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6L10 15l-5.4 3 1.2-6L1.3 7.8l6.1-.7z"
                    />
                </symbol>
            </svg>

            <header className="topo">
                <div className="moldura">
                    <a className="marca" href="#inicio" aria-label="Tico's Pizzaria, início">
                        <img src={logo} alt="" width={34} height={34} className={ehIphone ? 'marca-ios' : undefined}/>
                        <span>Tico's Pizzaria</span>
                    </a>
                    <nav className="nav" aria-label="Seções">
                        <a href="#cardapio">Cardápio</a>
                        <a href="#casa">A casa</a>
                        <a href="#avaliacoes">Avaliações</a>
                        <a href="#onde">Onde estamos</a>
                    </nav>
                    <div className="topo-dir">
                        <p className="status">
                            <span className="pulso" data-aberta={estado.aberta ? '1' : '0'}/>
                            <span>{estado.texto}</span>
                        </p>
                        <a className="btn btn-acao" href={ANOTA_URL} target="_blank" rel="noopener">
                            Peça agora
                        </a>
                    </div>
                </div>
            </header>

            <main id="inicio">
                <div className="tela">
                    <Abertura/>
                    <Faixa/>
                </div>
                <Cardapio/>
                <Casa/>
                <Avaliacoes/>
                <Perguntas/>
                <OndeEstamos/>
                <ChamadaFinal/>
            </main>

            <footer className="rodape">
                <div className="moldura">
                    <span className="rodape-marca">
                        <img src="/ticos/assets/T-180.webp" alt="" width={28} height={28} loading="lazy"/>{' '}
                        © 2026 Tico's Pizzaria · Atibaia — SP
                    </span>
                    <p className="rodape-aviso">
                        Preços, bordas e adicionais no cardápio online. Sabores sujeitos à disponibilidade do dia.
                    </p>
                </div>
            </footer>

            <BarraPedido/>
        </>
    );
};

export default Home;
