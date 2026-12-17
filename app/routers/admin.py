"""Painel admin da roleta: lista os cadastros. Exige sessão de um cliente que está na tabela admins."""

from fastapi import APIRouter, Header
from sqlalchemy import text

from app.admins import eh_admin
from app.campanhas import campanha_vigente
from app.db import get_engine
from app.giros import saldo
from app.routers.roleta import recusa
from app.sessoes import sessao_roleta_valida

router = APIRouter(prefix="/api/roleta/admin", tags=["admin"])


@router.get("/clientes")
def listar_clientes(authorization: str | None = Header(default=None)):
    if not authorization or not authorization.startswith("Bearer "):
        return recusa(401, "Sessão ausente. Entre novamente.")
    token = authorization[len("Bearer "):]
    with get_engine().begin() as conn:
        sessao = sessao_roleta_valida(conn, token)
        if sessao is None:
            return recusa(401, "Sessão expirada. Entre novamente.")
        if not eh_admin(conn, sessao["cliente_id"]):
            return recusa(403, "Acesso restrito a administradores.")
        campanha = campanha_vigente(conn)
        linhas = conn.execute(
            text("""
                select id, nome, telefone, email, origem, criado_em
                from clientes
                order by criado_em desc, id desc
                limit 500
            """)
        ).mappings().all()
        clientes = [
            {
                "id": r["id"],
                "nome": r["nome"],
                "telefone": r["telefone"],
                "email": r["email"],
                "origem": r["origem"],
                "criadoEm": r["criado_em"].isoformat(),
                "giros": saldo(conn, r["id"], campanha["id"]) if campanha else None,
            }
            for r in linhas
        ]
    return {"clientes": clientes}
