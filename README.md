# Roleta Tico's — API

Backend da roleta de prêmios. Roda separado do front, que continua em `main`/`feature/roleta`.

Esta branch (`backend/roleta-api`) é órfã: não tem histórico em comum com o front, então não depende de nenhum arquivo dele.

## Stack

- Python 3.12, FastAPI, SQLAlchemy 2 (SQL explícito, sem ORM), Alembic
- PostgreSQL **15 ou mais novo** (usa `UNIQUE ... NULLS NOT DISTINCT`)
- Docker para instalar e rodar

## Como rodar

```bash
cp .env.example .env          # preencha os segredos e as coordenadas da loja
docker compose up -d --build api
```

As migrations rodam sozinhas ao subir o container. A API fica em `http://localhost:8000` e a documentação em `/docs`.

### Banco local (desenvolvimento e testes)

```bash
docker compose --profile db-local up -d db
```

Esse perfil cria o banco `ticos` e o `ticos_test`. Em produção, o `DATABASE_URL` aponta para a VM do Postgres e o perfil não é usado.

### Testes

Os testes de banco apagam as tabelas do `TEST_DATABASE_URL`. O código recusa qualquer nome que não tenha `test`.

```bash
docker compose --profile db-local up -d db
docker compose run --rm -e TEST_DATABASE_URL=postgresql+psycopg://ticos:ticos@db:5432/ticos_test api pytest -q
```

Testes sem banco (`tests/test_unit.py`) rodam mesmo sem `TEST_DATABASE_URL`.

## Deploy no thanos

- Banco: database `roleta` (e `roleta_test` para os testes) no `postgres-stack-ia`, com o role `roleta`. Não fica publicado.
- API: `~/roleta-api` no thanos, com `deploy/thanos/compose.prod.yaml`. Publicada só no IP do Tailscale (`100.97.123.78:8200`).
- Testes no servidor: `docker compose -f compose.prod.yaml run --rm api pytest -q`.
- O `.env` do servidor fica com permissão 600 e nunca vai para o git.

## Variáveis de ambiente

| Variável | Para que serve |
|---|---|
| `DATABASE_URL` | Banco principal (VM do Postgres em produção) |
| `STAFF_TOKEN` | Token do caixa e do painel (enviado em `X-Staff-Token`) |
| `HASH_SECRET` | Segredo do HMAC de códigos e sessões. Sem ele a API não gera sessões |
| `API_PUBLIC_URL` | Base dos links de resgate do delivery |
| `FRONT_URL` | Para onde o link redireciona (`/roleta`) |
| `LINK_TTL_MINUTES`, `CODIGO_TTL_MINUTES`, `SESSAO_ROLETA_TTL_MINUTES` | Validades |
| `LOJA_LATITUDE`, `LOJA_LONGITUDE` | Coordenadas da loja para calcular a distância |
| `MAIL_BACKEND` | `mailersend` (envio real), `log` (só imprime no console, dev) ou `memoria` (testes) |
| `MAILERSEND_API_KEY` | Chave da MailerSend. Fica só no `.env` do servidor, nunca no git |
| `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | Remetente, que precisa estar verificado na MailerSend |
| `MAIL_LOGO_URL` | URL pública da logo para o e-mail |

## Endpoints

| Método | Caminho | Quem usa | O que faz |
|---|---|---|---|
| POST | `/api/roleta/codigo` | roleta | Envia código por e-mail (202) |
| POST | `/api/roleta/verificar` | roleta | Confere o código, reconhece ou cria o cliente, devolve `token` |
| POST | `/api/roleta/estado` | roleta | Saldo e primeiro nome. Aplica mínimo e bônus de faixa |
| POST | `/api/roleta/entrada` | roleta | Registra um acesso com localização (204) |
| POST | `/api/roleta/girar` | roleta | Consome 1 giro, sorteia, emite cupom se houver prêmio |
| POST | `/api/caixa/cupons/{token}/resgate` | caixa | Resgata o cupom no balcão e credita o bônus por uso |
| POST | `/api/caixa/cupons/{token}/link` | caixa | Gera o link de resgate do delivery (uso único, 5 min) |
| GET | `/api/resgate-link/{token}` | cliente | Resgata pelo link e redireciona para `/roleta?resgate=ok|erro` |
| GET | `/api/painel/clientes?telefone=` | painel | Acha o cliente pelo telefone e mostra o saldo |
| POST | `/api/painel/giros/manual` | painel | Crédito ou desconto manual, com motivo obrigatório |
| POST | `/api/painel/regras` | painel | Nova versão de uma regra (mínimo, faixa ou uso) |
| GET | `/health` | infra | Checa o banco |

Caixa e painel exigem `X-Staff-Token` e `X-Operador`.

## Regras já implementadas

- Cliente reconhecido só pelo telefone. O nome serve para saudação.
- Mínimo: lançado uma vez por cliente e campanha.
- Bônus de faixa: não cumulativo, vale a maior faixa. Só a diferença é creditada, e nada é estornado se a regra cair.
- Desconto: só giros manuais. Mínimo e bônus nunca são descontados.
- Bônus por uso: regra vigente na data do resgate, uma vez por cupom.
- Localização: registrada na entrada e no giro, sem bloquear.

## Pendências antes de produção

- **Pesos dos prêmios** em `app/premios.py` são placeholders.
- **Limite de envio de código** por telefone e por e-mail: não há ainda.
- **Login por pessoa** para caixa e painel: hoje é um token compartilhado.
- **Link do delivery** é um GET com efeito colateral (ver `app/routers/link.py`).
- **Atrás de proxy**, `request.client.host` é o IP do proxy. Ajustar antes de deploy.
- **Retenção** de IP e localização depois da promoção.
- **Front**: `/girar` agora devolve `cupom` e `/entrada` é novo. Ajustes no `roletaApi.ts` e na tela.
