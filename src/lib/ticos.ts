// Conteúdo da Tico's Pizzaria (porte do site estático em ~/dev/pizzariaticos.com.br/lp).
// Pedido e cardápio ficam no Anota; a página não tem preço.

export const ANOTA_URL = 'https://pedido.anota.ai/loja/pizzaria-ticos';
export const WHATSAPP_URL = 'https://wa.me/5511913542015?text=Ol%C3%A1!%20Quero%20fazer%20um%20pedido.';
export const WHATSAPP_DUVIDA_URL = 'https://wa.me/5511913542015?text=Ol%C3%A1!%20Tenho%20uma%20d%C3%BAvida.';
export const TELEFONE_HREF = 'tel:+551144113420';
export const MAPS_URL = 'https://maps.app.goo.gl/iUYuMEG6FjeNR9Qe9';
// Coordenadas da loja: alimentam o mini mapa (embed sem chave de API) e a rota.
export const LOJA_LAT_LNG = '-23.127846,-46.568392';
export const MAPA_EMBED_URL = `https://www.google.com/maps?q=${LOJA_LAT_LNG}&z=16&hl=pt-BR&output=embed`;
export const ROTA_URL = `https://www.google.com/maps/dir/?api=1&destination=${LOJA_LAT_LNG}&travelmode=driving`;
export const AVALIACOES_URL =
    'https://www.google.com/maps/place/?q=place_id:ChIJlc8nvxbBzpQRJLvbL-jixdI';

export const REDES = [
    {nome: 'Instagram', url: 'https://www.instagram.com/ticospizzarias/'},
    {nome: 'Facebook', url: 'https://www.facebook.com/share/187HmBaK83/'},
    {nome: 'TikTok', url: 'https://www.tiktok.com/@ticospizzarias'},
];

export const FRASES_CLIENTES = [
    'TOP das Galáxias',
    'Se tivessem 100 estrelas, eu daria!',
    'Ambiente rústico e chique',
    "Ir em Atibaia e não passar no Tico's, a viagem não fica completa",
    'A esfiha de temaki ganhou meu coração',
    'Pizza com muito recheio, tudo delicioso',
];

export const DISTRIBUICAO_NOTAS = [
    {nota: 5, quantidade: 1447, percentual: 75.7},
    {nota: 4, quantidade: 228, percentual: 11.9},
    {nota: 3, quantidade: 89, percentual: 4.7},
    {nota: 2, quantidade: 33, percentual: 1.7},
    {nota: 1, quantidade: 115, percentual: 6},
];

export const AVALIACOES = [
    {
        autor: 'Andressa F.',
        inicial: 'A',
        cor: '#5c6bc0',
        tempo: 'há 2 meses',
        texto: 'Pedimos em casa muitas vezes mas comer no local nem se compara... Pizza com muito recheio, tudo delicioso!!! Melhor pizzaria de Atibaia!!!!',
    },
    {
        autor: 'Tainara A.',
        inicial: 'T',
        cor: '#00897b',
        tempo: 'há 11 meses',
        texto: 'Faz 04 anos que saímos de Minas Gerais, para ir comer pizza em Atibaia, é a melhor que já experimentamos.',
    },
    {
        autor: 'Priscila M.',
        inicial: 'P',
        cor: '#c2185b',
        tempo: 'há 3 meses',
        texto: 'Tive um problema com a entrega pelo iFood, a pizza chegou toda virada, mas ao ligar para a pizzaria fui atendida com muita gentileza e rapidez. Mesmo não sendo culpa direta deles, resolveram imediatamente.',
    },
    {
        autor: 'Jéssica S.',
        inicial: 'J',
        cor: '#ef6c00',
        tempo: 'há 1 ano',
        texto: 'As esfihas são enormes e leves, qualidade surreal dos produtos e várias opções!!!! A esfiha de temaki ganhou meu coração!!!',
    },
    {
        autor: 'Angelika V.',
        inicial: 'A',
        cor: '#7b1fa2',
        tempo: 'há 3 anos',
        texto: 'Sou muito exigente com a massa e me conquistou, fina e crocante... sabor incrível as doces e salgadas.',
    },
    {
        autor: 'Gabriela L.',
        inicial: 'G',
        cor: '#3949ab',
        tempo: 'há 1 ano',
        texto: 'A pizza de costela II é deliciosa, as pimentinhas biquinho combinam demais.',
    },
];

export const SABORES_SALGADOS_DESTAQUE = [
    {nome: 'Lisboa', ingredientes: 'presunto, ovo, palmito'},
    {nome: 'Mafiosa', ingredientes: 'calabresa, berinjela, pimentão'},
    {nome: 'Baiana', ingredientes: 'calabresa, ovos, pimenta'},
    {nome: 'Texas', ingredientes: 'peito de peru, palmito, requeijão'},
    {nome: 'Obá Obá', ingredientes: 'frango, milho, bacon'},
];

export const SABORES_SALGADOS_EXTRA = [
    {nome: 'Carne Seca', ingredientes: 'carne seca, cebola e cream cheese'},
    {nome: 'Romanesca', ingredientes: 'requeijão, champignon e bacon'},
    {nome: 'Bacon', ingredientes: 'bacon, mussarela e cebola'},
    {nome: 'Siciliana', ingredientes: 'mussarela, bacon, champignon e cebola'},
    {nome: 'Nordestina', ingredientes: 'carne seca, ervilha, pimentão e mussarela'},
    {nome: 'À Moda do Forneiro', ingredientes: 'presunto, champignon, calabresa, cebola e pimentão'},
    {nome: 'Fantástica', ingredientes: 'presunto, champignon, salame, milho e mussarela'},
    {nome: 'Tradicional', ingredientes: 'calabresa, palmito, ervilha, cebola e ovos'},
    {nome: 'Lek Lek', ingredientes: 'presunto, ovos, mussarela e requeijão'},
    {nome: "À Moda do Tico's", ingredientes: 'presunto, mussarela, manjericão e parmesão'},
    {nome: 'Florentina', ingredientes: 'lombo, mussarela, cebola e requeijão'},
    {nome: 'Pizzaiolo', ingredientes: 'mussarela, champignon, palmito e catupiry'},
    {nome: 'Peito de Peru', ingredientes: 'peito de peru, milho e requeijão'},
    {nome: 'Frango Supreme', ingredientes: 'frango, cheddar, bacon, barbecue e batata palha'},
    {nome: "X-Tico's Tudo", ingredientes: 'hambúrguer, milho, presunto, bacon, champignon e mussarela'},
    {nome: 'Costela 2', ingredientes: 'costela, barbecue, mussarela, queijo coalho e cebola crispy'},
];

export const ESFIHAS = [
    {nome: 'Carne seca', ingredientes: 'com cream cheese'},
    {nome: 'Calabresa', ingredientes: 'com requeijão'},
    {nome: 'Camarão', ingredientes: 'com requeijão Scala'},
    {nome: 'Kinder Ovo', ingredientes: 'doce'},
    {nome: 'Morango especial', ingredientes: 'doce'},
];

export const CASA_ITENS = [
    {
        titulo: 'Uma história em cada pizza',
        foto: '/ticos/assets/fotos/pizza-forno-lenha-800.webp',
        texto: 'Cada pizza da casa começa com uma pergunta: que história ela vai contar? Um sabor de infância, uma noite com os amigos, um encontro de família que merece ser lembrado. Cada combinação é pensada para lembrar alguma coisa, e a pizza que chega à mesa costuma ser a história que o cliente pediu, com o recheio até a borda e a massa que descansa antes de abrir.',
    },
    {
        titulo: 'Bordas que viram assunto',
        foto: '/ticos/assets/fotos/calzone-forno-800.webp',
        texto: 'Borda esfiha, borda medalhão, borda recheada em gomos. São diversos formatos, e cada um tem o seu fã. Muita gente chega à pizzaria pensando só na borda e acaba pedindo a pizza inteira. Quando o recheio chega até a borda, a casca deixa de ser só casca e passa a fazer parte da história que você está comendo.',
    },
    {
        titulo: 'Salão e bar',
        foto: '/ticos/assets/fotos/balcao-kombi-800.webp',
        texto: 'Salão para ir com a família, com rodízio de esfihas e a Kombi vermelha que virou balcão do bar. Tem chope, caipirinha e drinks. É o lugar para começar a noite com uma bebida gelada e deixar a cozinha trabalhar no seu pedido, enquanto a conversa corre solta e cada história ganha companhia à mesa.',
    },
    {
        titulo: 'Pizza doce de verdade',
        foto: '/ticos/assets/fotos/pizza-doce-teia-800.webp',
        texto: 'São 27 sabores de pizza doce e 32 de esfiha doce. Há anos a fama da casa também é a sobremesa. Festa do Morango, Ferrero Rocher e Romeu e Julieta estão no cardápio para quem quer fechar a noite com um final feliz, e sempre sobra espaço para mais uma fatia.',
    },
];

// Uma resposta é uma sequência de trechos: texto puro ou um link com texto curto.
export type TrechoResposta = string | { texto: string; url: string };

// `tabela`, quando existir, substitui o texto corrido por linhas de dia e horário.
// `mapa` mostra o mini mapa com a rota logo abaixo da resposta.
export const PERGUNTAS: { pergunta: string; resposta: TrechoResposta[]; tabela?: [string, string][]; mapa?: boolean }[] = [
    {
        pergunta: "A Tico's faz pizza delivery em Atibaia?",
        resposta: [
            'Sim. A entrega é própria, pelos bairros de Atibaia. Peça pelo cardápio online em ',
            {texto: 'anota.ai', url: ANOTA_URL},
            ' ou pelo ',
            {texto: 'WhatsApp', url: WHATSAPP_URL},
            ' (11) 91354-2015.',
        ],
    },
    {
        pergunta: 'Qual o horário de funcionamento?',
        resposta: [],
        tabela: [
            ['Segunda a quinta e domingo', '18h às 22h45'],
            ['Sexta e sábado', '18h às 23h45'],
        ],
    },
    {
        pergunta: 'Onde fica a pizzaria?',
        resposta: [
            'Na Rua Yunes Demétrio Sabbag, 244, no Jardim Alvinópolis, em Atibaia (SP). Dá para jantar no salão, retirar no balcão ou pedir em casa.',
        ],
        mapa: true,
    },
    {
        pergunta: 'Tem esfiha e pizza doce?',
        resposta: [
            'Tem. As esfihas são abertas, na massa da casa, em versões salgadas e doces. São 27 sabores de pizza doce, como Festa do Morango, Ferrero Rocher e Romeu e Julieta.',
        ],
    },
    {
        pergunta: 'Como vejo o cardápio com preços?',
        resposta: [
            'O cardápio completo, com preços, bordas e adicionais, está no ',
            {texto: 'anota.ai', url: ANOTA_URL},
            '. É por lá também que se faz o pedido.',
        ],
    },
];
