// Envio de e-mail de teste (código da roleta) pela API da MailerSend.
// Uso: node --env-file=.env.email scripts/enviar-teste-email.mjs --para voce@exemplo.com --de remetente@dominio --nome "Fulano" --codigo 123456
// Roda só no computador de desenvolvimento. A chave nunca vai para o front-end.
import {readFile} from 'node:fs/promises';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, val, i, arr) => {
    if (val.startsWith('--')) acc.push([val.slice(2), arr[i + 1]]);
    return acc;
}, []));

const chave = process.env.MAILERSEND_API_KEY;
if (!chave) throw new Error('Defina MAILERSEND_API_KEY (use --env-file=.env.email).');
for (const campo of ['para', 'de']) {
    if (!args[campo]) throw new Error(`Informe --${campo} <e-mail>.`);
}

const nome = args.nome ?? 'cliente';
const codigo = args.codigo ?? '482915';
const modelo = await readFile(new URL('../emails/codigo-roleta.html', import.meta.url), 'utf8');
// --logo precisa ser uma URL pública (PNG ou JPG); e-mails não carregam arquivos locais.
if (!args.logo) console.warn('Aviso: sem --logo, a imagem da logo não aparece no e-mail.');
// --link é o endereço do botão "Voltar para a roleta" (URL pública do site).
if (!args.link) console.warn('Aviso: sem --link, o botão "Voltar para a roleta" fica sem destino.');
const html = modelo.replaceAll('{{nome}}', nome).replaceAll('{{codigo}}', codigo).replaceAll('{{logo}}', args.logo ?? '').replaceAll('{{link}}', args.link ?? '#');
const text = `Oi, ${nome}! Digite o código ${codigo} na roleta para continuar. Se você não pediu este código, ignore este e-mail.`;

const resposta = await fetch('https://api.mailersend.com/v1/email', {
    method: 'POST',
    headers: {
        Authorization: `Bearer ${chave}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    body: JSON.stringify({
        from: {email: args.de, name: "Tico's Pizzaria"},
        to: [{email: args.para, name: nome}],
        subject: 'Seu código de verificação',
        html,
        text,
        // Sem rastreamento de cliques e aberturas: pixels e links reescritos pesam contra a entrega.
        settings: {track_clicks: false, track_opens: false, track_content: false},
    }),
});

const corpo = resposta.status === 202 ? '' : await resposta.text();
console.log(`status: ${resposta.status}`);
console.log(`x-message-id: ${resposta.headers.get('x-message-id') ?? '(nenhum)'}`);
if (corpo) console.log(corpo);
