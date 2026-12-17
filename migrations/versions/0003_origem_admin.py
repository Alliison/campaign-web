"""clientes cadastrados pelo painel admin ganham origem 'admin'

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-17
"""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("alter table clientes drop constraint clientes_origem_check")
    op.execute(
        "alter table clientes add constraint clientes_origem_check "
        "check (origem in ('base_2025','base_2026','roleta','admin'))"
    )


def downgrade() -> None:
    op.execute("alter table clientes drop constraint clientes_origem_check")
    op.execute(
        "alter table clientes add constraint clientes_origem_check "
        "check (origem in ('base_2025','base_2026','roleta'))"
    )
