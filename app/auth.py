import hmac

from fastapi import Header, HTTPException

from app.config import settings


def exigir_staff(
    x_staff_token: str | None = Header(default=None),
    x_operador: str | None = Header(default=None),
) -> str:
    """Autentica caixa e painel pelo token compartilhado e devolve o nome do operador.

    Token compartilhado é provisório. Quando houver logins por pessoa, troque aqui.
    """
    if not settings.staff_token:
        raise HTTPException(status_code=503, detail="STAFF_TOKEN não configurado")
    if not x_staff_token or not hmac.compare_digest(x_staff_token, settings.staff_token):
        raise HTTPException(status_code=401, detail="não autorizado")
    operador = (x_operador or "").strip()
    if not operador:
        raise HTTPException(status_code=400, detail="informe o header X-Operador")
    return operador
