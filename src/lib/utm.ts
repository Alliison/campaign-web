// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getUTMs = (): any => {
    // pega "?a=1&b=2" ou, se vier após o hash, "#/.../?a=1&b=2"
    let query = window.location.search;
    if (!query && window.location.hash && window.location.hash.includes('?')) {
        query = window.location.hash.slice(window.location.hash.indexOf('?'));
    }
    if (!query) return {};

    const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
    const utms = {};
    for (const [key, value] of params.entries()) {
        if (key.toLowerCase().startsWith('utm')) {
            utms[key] = value; // mantém o nome da chave como veio na URL
        }
    }
    return utms;
};