"""tabela de admins da roleta: quem entra no painel de cadastros

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-17
"""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

STATEMENTS = [
    # Admin = cliente cadastrado aqui. Adicionar o id do cliente nesta tabela libera o painel no login.
    """
    create table admins (
      cliente_id bigint primary key references clientes(id),
      criado_em timestamptz not null default now(),
      criado_por text
    )
    """,
]


def upgrade() -> None:
    for comando in STATEMENTS:
        op.execute(comando)


def downgrade() -> None:
    op.execute("drop table if exists admins")
