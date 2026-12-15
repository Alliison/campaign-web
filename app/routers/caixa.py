"""Endpoints do caixa. Protegidos por STAFF_TOKEN e X-Operador."""

from fastapi import APIRouter, Depends, HTTPException

from app.auth import exigir_staff
from app.config import settings
from app.cupons import buscar_cupom, motivo_recusa, resgatar
from app.db import get_engine
from app.sessoes import criar_sessao_resgate

router = APIRouter(prefix="/api/caixa", tags=["caixa"])


@router.post("/cupons/{token}/resgate")
def resgatar_no_caixa(token: str, operador: str = Depends(exigir_staff)):
    with get_engine().begin() as conn:
        cupom = buscar_cupom(conn, token.upper())
        if cupom is None:
            raise HTTPException(status_code=404, detail="Cupom não encontrado")
        resultado = resgatar(conn, cupom_id=cupom["id"], forma="caixa", operador=operador)
        if resultado is None:
            # Levanta fora do bloco de sucesso: a transação é desfeita.
            raise HTTPException(status_code=409, detail=motivo_recusa(conn, cupom["id"]))
    return {
        "ok": True,
        "premio": resultado["premio"],
        "bonus_giros": resultado["bonus_giros"],
    }


@router.post("/cupons/{token}/link")
def gerar_link_de_resgate(token: str, operador: str = Depends(exigir_staff)):
    """O caixa autoriza um resgate pelo link (delivery). Válido por poucos minutos, uso único."""
    with get_engine().begin() as conn:
        cupom = buscar_cupom(conn, token.upper())
        if cupom is None:
            raise HTTPException(status_code=404, detail="Cupom não encontrado")
        if cupom["status"] != "ativo" or not cupom["valido"]:
            raise HTTPException(status_code=409, detail="Cupom não está disponível para resgate")
        bruto = criar_sessao_resgate(conn, cupom_id=cupom["id"], autorizado_por=operador)
    return {
        "url": f"{settings.api_public_url}/api/resgate-link/{bruto}",
        "validade_minutos": settings.link_ttl_minutes,
    }
