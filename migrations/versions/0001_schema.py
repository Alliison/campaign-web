"""schema inicial da roleta

Revision ID: 0001
Revises:
Create Date: 2026-12-15
"""

from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

# Cada comando é executado separadamente. Requer PostgreSQL 15+
# (usamos UNIQUE ... NULLS NOT DISTINCT).
STATEMENTS = [
    # Campanhas (a promoção tem início e fim)
    """
    create table campanhas (
      id bigserial primary key,
      nome text not null,
      inicio timestamptz not null,
      fim timestamptz not null,
      check (fim > inicio)
    )
    """,
    # Clientes. Telefone NÃO é unique: é chave de busca.
    """
    create table clientes (
      id bigserial primary key,
      nome text not null,
      telefone varchar(11),
      email text,
      total_gasto numeric(12,2) not null default 0,
      data_cadastro date,
      origem text not null check (origem in ('base_2025','base_2026','roleta')),
      criado_em timestamptz not null default now(),
      atualizado_em timestamptz not null default now()
    )
    """,
    "create index clientes_telefone_idx on clientes (telefone)",
    # Histórico de telefones de um cliente
    """
    create table cliente_telefones (
      cliente_id bigint not null references clientes(id),
      telefone varchar(11) not null,
      primeira_vez timestamptz not null default now(),
      ultima_vez timestamptz not null default now(),
      primary key (cliente_id, telefone)
    )
    """,
    "create index cliente_telefones_telefone_idx on cliente_telefones (telefone)",
    # Regras versionadas: uma versão aberta (vigente_ate nulo) por campanha, tipo e faixa
    """
    create table regras_giros (
      id bigserial primary key,
      campanha_id bigint not null references campanhas(id),
      tipo text not null check (tipo in ('minimo','faixa','uso')),
      total_min numeric(12,2),
      giros int not null check (giros > 0),
      vigente_de timestamptz not null default now(),
      vigente_ate timestamptz,
      criada_por text,
      check ((tipo = 'faixa') = (total_min is not null))
    )
    """,
    """
    create unique index regras_versao_aberta
      on regras_giros (campanha_id, tipo, total_min) nulls not distinct
      where vigente_ate is null
    """,
    # Sessão da roleta (token entregue após verificar o código)
    """
    create table sessoes_roleta (
      id bigserial primary key,
      token_hash bytea not null unique,
      cliente_id bigint not null references clientes(id),
      criada_em timestamptz not null default now(),
      expira_em timestamptz not null
    )
    """,
    # Código enviado por e-mail, guardado como HMAC
    """
    create table codigos_verificacao (
      id bigserial primary key,
      nome text not null,
      telefone varchar(11) not null,
      email text not null,
      codigo_hash bytea not null,
      tentativas int not null default 0,
      criado_em timestamptz not null default now(),
      expira_em timestamptz not null,
      usado_em timestamptz
    )
    """,
    "create index codigos_verificacao_telefone_idx on codigos_verificacao (telefone)",
    # Livro-razão de giros. Saldo = soma das quantidades.
    """
    create table giros_lancamentos (
      id bigserial primary key,
      cliente_id bigint not null references clientes(id),
      campanha_id bigint not null references campanhas(id),
      tipo text not null check (tipo in ('minimo','bonus_faixa','bonus_uso','manual','uso')),
      quantidade int not null check (quantidade <> 0),
      regra_id bigint references regras_giros(id),
      cupom_id bigint,
      sessao_id bigint references sessoes_roleta(id),
      premio text,
      motivo text,
      operador text,
      ip inet,
      user_agent text,
      latitude numeric(9,6),
      longitude numeric(9,6),
      precisao_m int,
      distancia_loja_m int,
      geo_status text check (geo_status in ('ok','negada','indisponivel')),
      criado_em timestamptz not null default now(),
      check (tipo in ('uso','manual') or quantidade > 0),
      check (tipo <> 'uso' or quantidade = -1),
      check (tipo <> 'manual' or motivo is not null)
    )
    """,
    # Cupons (prêmios). Token de 5 caracteres, único.
    """
    create table cupons (
      id bigserial primary key,
      cliente_id bigint not null references clientes(id),
      campanha_id bigint not null references campanhas(id),
      giro_id bigint not null unique references giros_lancamentos(id),
      token char(5) not null unique,
      premio text not null,
      status text not null default 'ativo'
        check (status in ('ativo','resgatado','expirado','cancelado')),
      emitido_em timestamptz not null default now(),
      expira_em timestamptz not null,
      resgatado_em timestamptz,
      resgatado_por text,
      forma text check (forma in ('caixa','link'))
    )
    """,
    "alter table giros_lancamentos add constraint giros_cupom_fk foreign key (cupom_id) references cupons(id)",
    # Um mínimo por cliente e campanha; um bônus de uso por cupom
    "create unique index giros_minimo_unico on giros_lancamentos (cliente_id, campanha_id) where tipo = 'minimo'",
    "create unique index giros_bonus_uso_unico on giros_lancamentos (cupom_id) where tipo = 'bonus_uso'",
    "create index giros_cliente_campanha_idx on giros_lancamentos (cliente_id, campanha_id)",
    "create index cupons_cliente_idx on cupons (cliente_id)",
    # Sessão de resgate pelo link (delivery). Uso único e curta.
    """
    create table sessoes_resgate (
      id bigserial primary key,
      token_hash bytea not null unique,
      cupom_id bigint not null references cupons(id),
      autorizado_por text not null,
      criada_em timestamptz not null default now(),
      expira_em timestamptz not null,
      usada_em timestamptz
    )
    """,
    # Cada carregamento da roleta
    """
    create table acessos (
      id bigserial primary key,
      cliente_id bigint references clientes(id),
      sessao_id bigint references sessoes_roleta(id),
      ip inet,
      user_agent text,
      latitude numeric(9,6),
      longitude numeric(9,6),
      precisao_m int,
      distancia_loja_m int,
      geo_status text check (geo_status in ('ok','negada','indisponivel')),
      criado_em timestamptz not null default now()
    )
    """,
    "create index acessos_cliente_idx on acessos (cliente_id)",
]


def upgrade() -> None:
    for comando in STATEMENTS:
        op.execute(comando)


def downgrade() -> None:
    op.execute(
        """
        drop table if exists acessos, sessoes_resgate, cupons, giros_lancamentos,
          codigos_verificacao, sessoes_roleta, regras_giros, cliente_telefones,
          clientes, campanhas cascade
        """
    )
