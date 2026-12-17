"""localização aproximada pelo IP quando o cliente não permite o GPS

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-17
"""

from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None

NOVO = ["ok", "negada", "indisponivel", "ip"]
ANTIGO = ["ok", "negada", "indisponivel"]


def _troca(tabela: str, valores: list[str]) -> None:
    lista = ", ".join(f"'{v}'" for v in valores)
    op.execute(f"alter table {tabela} drop constraint {tabela}_geo_status_check")
    op.execute(
        f"alter table {tabela} add constraint {tabela}_geo_status_check "
        f"check (geo_status = any (array[{lista}]::text[]))"
    )


def upgrade() -> None:
    _troca("acessos", NOVO)
    _troca("giros_lancamentos", NOVO)


def downgrade() -> None:
    _troca("acessos", ANTIGO)
    _troca("giros_lancamentos", ANTIGO)
