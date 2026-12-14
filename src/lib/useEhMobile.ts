import {useEffect, useState} from 'react';

// Mesma régua do CSS: abaixo de 900px a página é o layout de celular.
const CONSULTA = '(max-width: 899.98px)';

// Lê o tamanho da tela antes da primeira renderização, para não montar o layout errado.
export function useEhMobile(): boolean {
    const [mobile, setMobile] = useState(() => window.matchMedia(CONSULTA).matches);
    useEffect(() => {
        const mq = window.matchMedia(CONSULTA);
        const atualiza = () => setMobile(mq.matches);
        mq.addEventListener('change', atualiza);
        return () => mq.removeEventListener('change', atualiza);
    }, []);
    return mobile;
}
