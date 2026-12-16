// Compartilhar o prêmio. Usa o compartilhamento nativo do aparelho (lista de apps: WhatsApp, Instagram etc.).
// O token do cupom NÃO entra na mensagem: quem recebe o texto não pode resgatar o prêmio de outra pessoa.

export const urlRoleta = () => `${window.location.origin}/roleta`;

export const textoCompartilhar = (premio: string) =>
    `Veja o que eu ganhei na Roleta Premiada da Tico's Pizzaria: ${premio}! 🍕 Você também tem giros grátis para tentar. Gira aí: ${urlRoleta()}`;

export const podeCompartilharNativo = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';

// Abre a folha de compartilhamento do aparelho. Devolve false se o cliente cancelar.
export const compartilharPremio = async (premio: string): Promise<boolean> => {
    try {
        await navigator.share({title: "Roleta Premiada · Tico's Pizzaria", text: textoCompartilhar(premio), url: urlRoleta()});
        return true;
    } catch (erro) {
        // AbortError = o cliente fechou a folha sem escolher nada.
        if (erro instanceof DOMException && erro.name === 'AbortError') return false;
        throw erro;
    }
};

// Para computador (sem folha nativa): link do WhatsApp com a mesma mensagem.
export const linkWhatsApp = (premio: string) => `https://wa.me/?text=${encodeURIComponent(textoCompartilhar(premio))}`;
