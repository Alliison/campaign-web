from fastapi import APIRouter
from fastapi.responses import RedirectResponse

from app.config import settings
from app.db import get_engine
from app.sessoes import consumir_sessao_resgate

router = APIRouter(tags=["resgate-link"])


@router.get("/api/resgate-link/{token}")
def clicar_no_link(token: str):
    """Link do delivery. Resgata se houver autorização válida e volta para /roleta.

    Atenção: é um GET com efeito colateral. Leitores de prévia de links
    (WhatsApp, e-mail) podem consumir a sessão antes do cliente.
    """
    with get_engine().begin() as conn:
        resultado = consumir_sessao_resgate(conn, token)
    status = "ok" if resultado is not None else "erro"
    return RedirectResponse(f"{settings.front_url}/roleta?resgate={status}", status_code=302)
