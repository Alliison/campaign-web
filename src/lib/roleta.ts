// Segmentos da roleta. Só descrevem a roda: quem decide o prêmio é o servidor.
// Os `id` precisam bater com os ids devolvidos pela API (ver roletaApi.ts).
// Rótulos confirmados pelo cliente. Ordem = ordem das fatias na roda.

export interface RoletaPrize {
    id: string;
    label: string;
    // Sabor escrito na etiqueta da fatia (só visual).
    sabor?: string;
    // Foto real da fatia, em public/ticos/assets/roleta. Sem foto, a fatia é desenhada.
    foto?: string;
    color?: string;
}

export const ROLETA_PRIZES: RoletaPrize[] = [
    {id: 'borda-gratis', label: 'Borda Tradicional Grátis', foto: '/ticos/assets/roleta/fatia-pizza-1.webp'},
    {id: 'entrega-gratis', label: 'Entrega Grátis', foto: '/ticos/assets/roleta/fatia-pizza-2.webp'},
    {id: 'desconto-5', label: '5% de Desconto', foto: '/ticos/assets/roleta/fatia-pizza-3.webp'},
    {id: 'desconto-10', label: '10% de Desconto', foto: '/ticos/assets/roleta/fatia-pizza-4.webp'},
    {id: 'desconto-15', label: '15% de Desconto', foto: '/ticos/assets/roleta/fatia-pizza-5.webp'},
];
