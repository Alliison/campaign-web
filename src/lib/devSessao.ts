// Só no servidor de desenvolvimento, com VITE_VERIFICAR_EMAIL=false no .env.local:
// o formulário aparece, mas a tela do código é pulada (o back de dev aceita qualquer código).
// Em produção o valor é sempre false: o fluxo com código por e-mail roda normalmente.
export const PULAR_CODIGO_DEV: boolean =
    import.meta.env.DEV && import.meta.env.VITE_VERIFICAR_EMAIL === 'false';
