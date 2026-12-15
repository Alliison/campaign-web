import os

import pytest

# Precisa vir antes de importar a app, porque config lê o ambiente na importação.
TEST_URL = os.environ.get("TEST_DATABASE_URL")
if TEST_URL:
    nome_do_banco = TEST_URL.rsplit("/", 1)[-1]
    assert "test" in nome_do_banco, (
        "TEST_DATABASE_URL precisa apontar para um banco com 'test' no nome; "
        "os testes apagam todas as tabelas."
    )
    os.environ["DATABASE_URL"] = TEST_URL
# Valores fixos para os testes. Sobrescrevem o .env, que o compose injeta no container.
os.environ["STAFF_TOKEN"] = "teste-staff"
os.environ["HASH_SECRET"] = "teste-segredo"
os.environ["MAIL_BACKEND"] = "memoria"
os.environ["LOJA_LATITUDE"] = "-23.5505"
os.environ["LOJA_LONGITUDE"] = "-46.6333"

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from sqlalchemy import text  # noqa: E402

from app.db import get_engine  # noqa: E402

TABELAS = (
    "campanhas, clientes, cliente_telefones, regras_giros, sessoes_roleta, "
    "codigos_verificacao, giros_lancamentos, cupons, sessoes_resgate, acessos"
)


@pytest.fixture(scope="session")
def banco():
    if not TEST_URL:
        pytest.skip("defina TEST_DATABASE_URL para rodar os testes de banco")
    cfg = Config("alembic.ini")
    command.downgrade(cfg, "base")
    command.upgrade(cfg, "head")
    yield


@pytest.fixture
def limpo(banco):
    with get_engine().begin() as conn:
        conn.execute(text(f"truncate {TABELAS} restart identity cascade"))
    yield
