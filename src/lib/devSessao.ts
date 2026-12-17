// Só no servidor de desenvolvimento, com VITE_VERIFICAR_EMAIL=false no .env.local:
// entra direto com a sessão de teste (VITE_DEV_SESSION_TOKEN), sem código por e-mail.
// Em produção, ou com a flag em true/ausente, o valor é sempre null e o fluxo normal roda.
export const SESSAO_DEV: {token: string; admin: boolean} | null =
    import.meta.env.DEV && import.meta.env.VITE_VERIFICAR_EMAIL === 'false' && import.meta.env.VITE_DEV_SESSION_TOKEN
        ? {token: import.meta.env.VITE_DEV_SESSION_TOKEN as string, admin: import.meta.env.VITE_DEV_SESSION_ADMIN === 'true'}
        : null;
