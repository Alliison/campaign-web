// Máscaras
export const formatCPF = (value: string): string => {
    const n = value.replace(/\D/g, "").slice(0, 11);
    return n
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
};

export const formatCNPJ = (value: string): string => {
    const n = value.replace(/\D/g, "").slice(0, 14);
    return n
        .replace(/^(\d{2})(\d)/, "$1.$2")
        .replace(/^(\d{2}\.\d{3})(\d)/, "$1.$2")
        .replace(/^(\d{2}\.\d{3}\.\d{3})(\d)/, "$1/$2")
        .replace(/^(\d{2}\.\d{3}\.\d{3}\/\d{4})(\d{1,2})$/, "$1-$2");
};

export const formatTaxId = (value: string): string => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 11) return formatCPF(value);
    return formatCNPJ(value);
};

// Limpeza
export const cleanTaxId = (value: string): string => value.replace(/\D/g, "");

// Detectores
export const isCPF = (digits: string): boolean => digits.length === 11;
export const isCNPJ = (digits: string): boolean => digits.length === 14;

// Validações
export const validateCPF = (cpf: string): boolean => {
    const n = cpf.replace(/\D/g, "");
    if (n.length !== 11) return false;
    if (/^(\d)\1+$/.test(n)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(n[i]) * (10 - i);
    let rev = 11 - (sum % 11);
    const d1 = rev >= 10 ? 0 : rev;
    if (d1 !== parseInt(n[9])) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(n[i]) * (11 - i);
    rev = 11 - (sum % 11);
    const d2 = rev >= 10 ? 0 : rev;
    return d2 === parseInt(n[10]);
};

export const validateCNPJ = (cnpj: string): boolean => {
    const n = cnpj.replace(/\D/g, "");
    if (n.length !== 14) return false;
    if (/^(\d)\1+$/.test(n)) return false;

    const calcDigit = (base: number[]) => {
        const sum = base.reduce((acc, val, idx) => acc + val * weights[idx], 0);
        const mod = sum % 11;
        return mod < 2 ? 0 : 11 - mod;
    };

    const weights = [5,4,3,2,9,8,7,6,5,4,3,2];
    const nums12 = n.slice(0, 12).split("").map(Number);
    const d1 = calcDigit(nums12);

    const weights2 = [6, ...weights];
    const nums13 = n.slice(0, 12).split("").map(Number).concat(d1);
    const d2 = ((arr: number[]) => {
        const sum = arr.reduce((acc, val, idx) => acc + val * weights2[idx], 0);
        const mod = sum % 11;
        return mod < 2 ? 0 : 11 - mod;
    })(nums13);

    return d1 === parseInt(n[12]) && d2 === parseInt(n[13]);
};

// Validação unificada
export const validateTaxId = (value: string): boolean => {
    const digits = cleanTaxId(value);
    if (isCPF(digits)) return validateCPF(digits);
    if (isCNPJ(digits)) return validateCNPJ(digits);
    return false;
};

// Exporte compatível, caso outros arquivos usem.
export const cleanCPF = cleanTaxId;
