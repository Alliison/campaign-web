// Aberto ou fechado, calculado no navegador (port do horario.js do site da Tico's).
// O relógio é o da LOJA (America/Sao_Paulo), não o do aparelho.
// ⚠️ Se a loja mudar o horário na Anota, este arquivo precisa mudar também.

type Faixa = [string, string];

const AGENDA: Record<string, Faixa[]> = {
    seg: [['18:00', '22:45']],
    ter: [['18:00', '22:45']],
    qua: [['18:00', '22:45']],
    qui: [['18:00', '22:45']],
    sex: [['18:00', '23:45']],
    sáb: [['18:00', '23:45']],
    dom: [['18:00', '22:45']],
};
const ORDEM = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

export interface EstadoLoja {
    aberta: boolean;
    texto: string;
}

function relogioDaLoja(agora: Date) {
    const fmt = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
    const partes = Object.fromEntries(fmt.formatToParts(agora).map((x) => [x.type, x.value]));
    return {
        dia: partes.weekday.replace('.', '').toLowerCase().slice(0, 3),
        hhmm: `${partes.hour}:${partes.minute}`,
    };
}

const hora = (h: string) => h.replace(':00', 'h').replace(':', 'h');

export function estadoDaLoja(agora: Date = new Date()): EstadoLoja {
    const {dia, hhmm} = relogioDaLoja(agora);
    const i = ORDEM.indexOf(dia);
    if (i < 0) return {aberta: false, texto: 'Consulte o horário'};

    const hoje = AGENDA[dia] || [];
    const aberto = hoje.find(([a, f]) => hhmm >= a && hhmm <= f);
    if (aberto) return {aberta: true, texto: `Aberto agora · fecha ${hora(aberto[1])}`};

    const maisTarde = hoje.find(([a]) => a > hhmm);
    if (maisTarde) return {aberta: false, texto: `Fechado · abre hoje ${hora(maisTarde[0])}`};

    for (let n = 1; n <= 7; n++) {
        const d = ORDEM[(i + n) % 7];
        const faixas = AGENDA[d] || [];
        if (faixas.length) {
            return {
                aberta: false,
                texto: `Fechado · abre ${n === 1 ? 'amanhã' : d} ${hora(faixas[0][0])}`,
            };
        }
    }
    return {aberta: false, texto: 'Fechado'};
}
