// Guardado no navegador do cliente: depois de fechar uma vez, a apresentação não volta.
const CHAVE = 'ticos.roleta.apresentacao.v1';

export const apresentacaoJaVista = () => {
    try {
        return window.localStorage.getItem(CHAVE) === '1';
    } catch {
        return false;
    }
};

export const marcarApresentacaoVista = () => {
    try {
        window.localStorage.setItem(CHAVE, '1');
    } catch {
        // Sem armazenamento disponível (ex.: navegação privada): a apresentação aparece de novo.
    }
};
