import {useEffect, useRef, useState} from 'react';
import logo from '@/assets/logo-ticos.webp';
import {
    ANOTA_URL,
    AVALIACOES,
    AVALIACOES_URL,
    CASA_ITENS,
    ESFIHAS,
    FRASES_CLIENTES,
    MAPA_EMBED_URL,
    MAPS_URL,
    PERGUNTAS,
    ROTA_URL,
    SABORES_SALGADOS_DESTAQUE,
    SABORES_SALGADOS_EXTRA,
    TELEFONE_HREF,
    TrechoResposta,
    WHATSAPP_DUVIDA_URL,
    WHATSAPP_URL,
} from '@/lib/ticos';
import {estadoDaLoja} from '@/lib/horario';

// Layout de celular, feito do zero: uma coisa por vez, mão livre, ação sempre ao alcance do polegar.
// O desktop tem a própria estrutura em Home.tsx e nunca passa por aqui.

const TROCA_MS = 5000;

function useEstado() {
    const [estado, setEstado] = useState(() => estadoDaLoja());
    useEffect(() => {
        const id = window.setInterval(() => setEstado(estadoDaLoja()), 60000);
        return () => window.clearInterval(id);
    }, []);
    return estado;
}

const Resposta = ({trechos}: { trechos: TrechoResposta[] }) => (
    <>
        {trechos.map((t, i) =>
            typeof t === 'string' ? (
                <span key={i}>{t}</span>
            ) : (
                <a key={i} className="m-link" href={t.url} target="_blank" rel="noopener">
                    {t.texto}
                </a>
            ),
        )}
    </>
);

const Cabecalho = ({rotulo, titulo, uma_linha}: { rotulo?: string; titulo: string; uma_linha?: boolean }) => (
    <header className="m-cab">
        {rotulo && <p className="m-rotulo">{rotulo}</p>}
        <h2 className={uma_linha ? 'm-uma-linha' : undefined}>{titulo}</h2>
    </header>
);

// Uma barra, duas ações, sempre embaixo: é o que o polegar alcança.
const BarraPedido = () => (
    <nav className="m-barra" aria-label="Pedido">
        <a className="m-btn m-btn-linha" href={WHATSAPP_URL} target="_blank" rel="noopener" aria-label="Pedir pelo WhatsApp">
            WhatsApp
        </a>
        <a className="m-btn m-btn-acao" href={ANOTA_URL} target="_blank" rel="noopener">
            Peça agora
        </a>
    </nav>
);

const AVAL_MS = 4500;

// Avaliações passam sozinhas, uma por vez, só enquanto a seção está na tela.
const Depoimentos = () => {
    const [ativo, setAtivo] = useState(0);
    const [emFoco, setEmFoco] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observador = new IntersectionObserver(
            ([e]) => setEmFoco(e.isIntersecting && e.intersectionRatio >= 0.5),
            {threshold: [0, 0.5]},
        );
        observador.observe(el);
        return () => observador.disconnect();
    }, []);

    useEffect(() => {
        if (!emFoco) {
            setAtivo(0);
            return;
        }
        const id = window.setTimeout(() => setAtivo((v) => (v + 1) % AVALIACOES.length), AVAL_MS);
        return () => window.clearTimeout(id);
    }, [emFoco, ativo]);

    return (
        <div className="m-av" ref={ref}>
            <div className="m-av-janela">
                <div className="m-av-trilho" style={{transform: `translateX(-${ativo * 100}%)`}}>
                    {AVALIACOES.map((a) => (
                        <figure key={a.autor} className="m-review">
                            <figcaption>
                                <span className="m-avatar" style={{background: a.cor}} aria-hidden="true">
                                    {a.inicial}
                                </span>
                                <span>
                                    <b>{a.autor}</b>
                                    <small>{a.tempo}</small>
                                </span>
                            </figcaption>
                            <blockquote>{a.texto}</blockquote>
                        </figure>
                    ))}
                </div>
            </div>
            <div className="m-av-pontos" aria-hidden="true">
                {AVALIACOES.map((a, i) => (
                    <span key={a.autor} className={i === ativo ? 'on' : undefined}/>
                ))}
            </div>
        </div>
    );
};

const Casa = () => {
    const [ativo, setAtivo] = useState(0);
    const [emFoco, setEmFoco] = useState(false);
    const ref = useRef<HTMLElement>(null);

    // Só gira enquanto a seção está na tela; quando sai, volta ao primeiro item.
    useEffect(() => {
        const secao = ref.current;
        if (!secao) return;
        const observador = new IntersectionObserver(
            ([e]) => setEmFoco(e.isIntersecting && e.intersectionRatio >= 0.5),
            {threshold: [0, 0.5]},
        );
        observador.observe(secao);
        return () => observador.disconnect();
    }, []);

    useEffect(() => {
        if (!emFoco) {
            setAtivo(0);
            return;
        }
        const id = window.setTimeout(() => setAtivo((v) => (v + 1) % CASA_ITENS.length), TROCA_MS);
        return () => window.clearTimeout(id);
    }, [emFoco, ativo]);

    const item = CASA_ITENS[ativo];
    return (
        <section className="m-secao" id="casa" ref={ref}>
            <Cabecalho titulo="A pizza ❤️ da cidade" uma_linha/>
            <div className="m-casa-titulo" aria-live="polite">
                <h3 key={item.titulo} className="m-casa-titulo-txt">{item.titulo}</h3>
            </div>
            <figure className="m-casa-foto">
                <img key={item.foto} src={item.foto} width={800} height={600} loading="lazy" alt=""/>
                {emFoco && <span className="m-progresso" key={`p${ativo}`} aria-hidden="true"/>}
            </figure>
            <p className="m-casa-texto">{item.texto}</p>
        </section>
    );
};

const Perguntas = () => {
    const [aberta, setAberta] = useState<number | null>(null);
    return (
        <section className="m-secao" id="perguntas">
            <Cabecalho rotulo="perguntas frequentes" titulo="Tire suas dúvidas"/>
            <div className="m-faq">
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
                        <div className="m-faq-corpo">
                            {p.tabela ? (
                                <dl className="m-tabela">
                                    {p.tabela.map(([dia, hora]) => (
                                        <div key={dia}>
                                            <dt>{dia}</dt>
                                            <dd>{hora}</dd>
                                        </div>
                                    ))}
                                </dl>
                            ) : (
                                <p>
                                    <Resposta trechos={p.resposta}/>
                                </p>
                            )}
                            {p.mapa && (
                                <div className="m-faq-mapa">
                                    <figure>
                                        <img
                                            src="/ticos/assets/fotos/fachada-noite-800.webp"
                                            width={800}
                                            height={600}
                                            loading="lazy"
                                            alt="Fachada da Tico's Pizzaria à noite"
                                        />
                                    </figure>
                                    <div className="m-mapa">
                                        <iframe src={MAPA_EMBED_URL} title="Mapa da Tico's Pizzaria" loading="lazy" tabIndex={-1}/>
                                        <a href={ROTA_URL} target="_blank" rel="noopener" aria-label="Ver a rota até a Tico's Pizzaria">
                                            Ver rota →
                                        </a>
                                    </div>
                                </div>
                            )}
                        </div>
                    </details>
                ))}
            </div>
            <p className="m-duvida">
                Ficou com dúvida?{' '}
                <a href={WHATSAPP_DUVIDA_URL} target="_blank" rel="noopener">
                    Chama no WhatsApp
                </a>
            </p>
        </section>
    );
};

const HomeMobile = () => {
    const estado = useEstado();
    const flavors = [...SABORES_SALGADOS_DESTAQUE, ...SABORES_SALGADOS_EXTRA];
    return (
        <div className="m-app">
            <header className="m-topo">
                <a className="m-marca" href="#inicio" aria-label="Tico's Pizzaria, início">
                    <img src={logo} alt="" width={32} height={32}/>
                    <span>Tico's Pizzaria</span>
                </a>
            </header>

            <main id="inicio">
                <div className="m-tela">
                <section className="m-abertura">
                    <p className="m-rotulo m-rotulo-topo">A melhor da cidade</p>
                    <h1>
                        A pizza que você <em>confia</em>
                    </h1>
                    <div className="m-arco-wrap">
                        <figure className="m-arco">
                            <img
                                src="/ticos/assets/fotos/forno-lenha-pizzas-800.webp"
                                srcSet="/ticos/assets/fotos/forno-lenha-pizzas-800.webp 800w, /ticos/assets/fotos/forno-lenha-pizzas-1600.webp 1600w"
                                sizes="100vw"
                                width={800}
                                height={600}
                                alt="Pizzas assando no forno a lenha da Tico's"
                            />
                        </figure>
                        <p className="m-selo" aria-label="Nota 4,5 no Google">
                            <strong>4,5★</strong>
                            <span>no Google</span>
                        </p>
                    </div>
                </section>

                <div className="m-faixa" aria-label="O que dizem os clientes">
                    <div className="m-faixa-trilho">
                        {[...FRASES_CLIENTES, ...FRASES_CLIENTES].map((f, i) => (
                            <span key={i}>{f}</span>
                        ))}
                    </div>
                </div>
                </div>

                <section className="m-secao m-papel" id="cardapio">
                    <Cabecalho rotulo="o cardápio de 2026" titulo="Tem sabor para cada tipo de fome"/>
                    <div className="m-grade">
                        <a className="m-card" href={ANOTA_URL} target="_blank" rel="noopener">
                            <img
                                src="/ticos/assets/fotos/pizza-parma-800.webp"
                                width={800}
                                height={530}
                                loading="lazy"
                                alt="Pizza Parma com rúcula e tomate seco"
                            />
                            <span className="m-card-txt">
                                <em>Os tops da Tico's</em>
                                <strong>As mais amadas da casa</strong>
                            </span>
                        </a>
                        <a className="m-card" href={ANOTA_URL} target="_blank" rel="noopener">
                            <img
                                src="/ticos/assets/fotos/pizza-forno-lenha-800.webp"
                                width={800}
                                height={600}
                                loading="lazy"
                                alt="Pizza na pá, em frente ao forno a lenha"
                            />
                            <span className="m-card-txt">
                                <em>Mais pedidas</em>
                                <strong>As que mais saem, toda noite</strong>
                            </span>
                        </a>
                        <div className="m-card m-card-lista m-card-escuro m-card-caprichada">
                            <span className="m-card-txt">
                                <em>Hoje eu quero uma caprichada</em>
                            </span>
                            <ul className="m-lista">
                                {flavors.map((s) => (
                                    <li key={s.nome}>{s.nome}</li>
                                ))}
                            </ul>
                        </div>
                        <a className="m-card" href={ANOTA_URL} target="_blank" rel="noopener">
                            <img
                                src="/ticos/assets/fotos/pizza-chocolate-morango-800.webp"
                                width={800}
                                height={728}
                                loading="lazy"
                                alt="Pizza doce de chocolate com morangos"
                            />
                            <span className="m-card-txt">
                                <em>Hoje eu mereço</em>
                                <strong>Pizzas doces</strong>
                            </span>
                        </a>
                        <a className="m-card" href={ANOTA_URL} target="_blank" rel="noopener">
                            <img
                                src="/ticos/assets/fotos/pizza-borda-esfiha-800.webp"
                                width={800}
                                height={600}
                                loading="lazy"
                                alt="Pizza com borda em formato de esfiha"
                            />
                            <span className="m-card-txt">
                                <em>As surpresas Tico's</em>
                                <strong>As que ninguém espera encontrar</strong>
                            </span>
                        </a>
                        <div className="m-card m-card-lista m-card-vinho m-card-esfihas">
                            <span className="m-card-txt">
                                <em>Esfihas</em>
                            </span>
                            <ul className="m-lista">
                                {ESFIHAS.map((e) => (
                                    <li key={e.nome}>{e.nome}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <a className="m-btn m-btn-acao m-btn-largo m-pulsa" href={ANOTA_URL} target="_blank" rel="noopener">
                        Abrir o cardápio completo
                    </a>
                </section>

                <Casa/>

                <section className="m-secao m-escuro" id="avaliacoes">
                    <h2 className="m-h2">Quem janta avalia</h2>
                    <div className="m-nota-grande">
                        <strong>4,5</strong>
                        <span className="m-estrelas" aria-label="4,5 de 5 estrelas">★★★★★</span>
                    </div>
                    <Depoimentos/>
                    <div className="m-links-escuro">
                        <a className="m-btn-amarelo" href={AVALIACOES_URL} target="_blank" rel="noopener">
                            Ver no Google
                        </a>
                        <a className="m-btn-amarelo m-btn-amarelo-cheio" href={ANOTA_URL} target="_blank" rel="noopener">
                            Pedir agora
                        </a>
                    </div>
                </section>

                <Perguntas/>

                <section className="m-secao m-papel" id="onde">
                    <Cabecalho rotulo="onde estamos" titulo="A coroa acesa no alto do Alvinópolis"/>
                    <figure className="m-onde-foto">
                        <img
                            src="/ticos/assets/fotos/fachada-noite-800.webp"
                            width={800}
                            height={450}
                            loading="lazy"
                            alt="Fachada da Tico's Pizzaria à noite"
                        />
                    </figure>
                    <dl className="m-ficha">
                        <div>
                            <dt>Endereço</dt>
                            <dd>
                                Rua Yunes Demétrio Sabbag, 244 · Jardim Alvinópolis, Atibaia
                            </dd>
                            <a className="m-link-linha" href={MAPS_URL} target="_blank" rel="noopener">
                                Abrir no mapa
                            </a>
                        </div>
                        <div>
                            <dt>Horário</dt>
                            <dd className="m-horas">
                                <span>Seg a qui e dom</span>
                                <b>18h às 22h45</b>
                                <span>Sex e sáb</span>
                                <b>18h às 23h45</b>
                            </dd>
                            <p className="m-status">
                                <span className="m-pulso" data-aberta={estado.aberta ? '1' : '0'}/>
                                {estado.texto}
                            </p>
                        </div>
                    </dl>
                </section>

                <section className="m-final">
                    <h2>
                        Já sabe o sabor?
                        <em>O forno já está aceso</em>
                    </h2>
                    <a className="m-btn m-btn-escuro" href={ANOTA_URL} target="_blank" rel="noopener">
                        Pedir pelo cardápio online
                    </a>
                </section>
            </main>

            <footer className="m-rodape">
                <p>© 2026 Tico's Pizzaria · Atibaia — SP</p>
                <p>Preços, bordas e adicionais no cardápio online. Sabores sujeitos à disponibilidade do dia.</p>
            </footer>

            <div className="m-fundo-seguro" aria-hidden="true"/>
            <BarraPedido/>
        </div>
    );
};

export default HomeMobile;
