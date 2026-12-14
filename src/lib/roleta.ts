// Segmentos da roleta. Só descrevem a roda: quem decide o prêmio é o servidor.
// Os `id` precisam bater com os ids devolvidos pela API (ver roletaApi.ts).
// Os rótulos são PLACEHOLDERS até o cliente confirmar os prêmios.

export interface RoletaPrize {
    id: string;
    label: string;
    color?: string;
}

export const ROLETA_PRIZES: RoletaPrize[] = [
    {id: 'promocode-1', label: '1 Promocode'},
    {id: 'promocode-2', label: '2 Promocodes'},
    {id: 'promocode-5', label: '5 Promocodes'},
    {id: 'desconto', label: '10% OFF'},
    {id: 'nada', label: 'Tente de novo'},
];
