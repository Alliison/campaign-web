// Configuração da roleta da campanha.
// Os prêmios e pesos abaixo são PLACEHOLDERS: ajuste com os prêmios reais do cliente.
// `weight` define a chance relativa de cada segmento ser sorteado.

export interface RoletaPrize {
    id: string;
    label: string;
    weight: number;
    color?: string;
}

export const ROLETA_PRIZES: RoletaPrize[] = [
    {id: 'promocode-1', label: '1 Promocode', weight: 40},
    {id: 'promocode-2', label: '2 Promocodes', weight: 25},
    {id: 'promocode-5', label: '5 Promocodes', weight: 10},
    {id: 'desconto', label: '10% OFF', weight: 15},
    {id: 'nada', label: 'Tente de novo', weight: 10},
];

// Sorteia um prêmio proporcionalmente aos pesos.
export function pickWeightedPrize(prizes: RoletaPrize[], random: () => number = Math.random): RoletaPrize {
    const total = prizes.reduce((sum, p) => sum + p.weight, 0);
    let cursor = random() * total;
    for (const prize of prizes) {
        cursor -= prize.weight;
        if (cursor < 0) return prize;
    }
    return prizes[prizes.length - 1];
}
