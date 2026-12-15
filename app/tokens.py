import hmac
import secrets

from app.config import settings

# 31 caracteres: sem 0, O, 1, I e L, para o caixa ler sem confundir.
ALFABETO_CUPOM = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"


def gerar_cupom_token() -> str:
    return "".join(secrets.choice(ALFABETO_CUPOM) for _ in range(5))


def gerar_token_sessao() -> str:
    return secrets.token_urlsafe(32)


def gerar_codigo() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_segredo(valor: str) -> bytes:
    """HMAC com HASH_SECRET. Usado para códigos e tokens de sessão no banco."""
    if not settings.hash_secret:
        raise RuntimeError("HASH_SECRET não configurado")
    return hmac.new(settings.hash_secret.encode(), valor.encode(), "sha256").digest()
