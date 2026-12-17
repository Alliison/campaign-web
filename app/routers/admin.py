"""Painel admin da roleta. Todas as rotas exigem sessão de um cliente que está na tabela admins."""

from typing import Annotated

from fastapi import APIRouter, Header
from pydantic import BaseModel, Field
from sqlalchemy import text

from app.admins import eh_admin
from app.campanhas import campanha_vigente
from app.clientes import identificar_por_telefone, vincular_telefone
from app.db import get_engine
from app.giros import registrar_manual, saldo, travar_cliente
from app.routers.roleta import EMAIL_RE, recusa
from app.sessoes import sessao_roleta_valida
from app.telefone import normalizar_telefone

router = APIRouter(prefix="/api/roleta/admin", tags=["admin"])


def _admin_da_sessao(conn, authorization: str | None):
    """Devolve (nome_do_admin, None) se a sessão é de admin; senão (None, resposta de erro)."""
    if not authorization or not authorization.startswith("Bearer "):
        return None, recusa(401, "Sessão ausente. Entre novamente.")
    sessao = sessao_roleta_valida(conn, authorization[len("Bearer "):])
    if sessao is None:
        return None, recusa(401, "Sessão expirada. Entre novamente.")
    if not eh_admin(conn, sessao["cliente_id"]):
        return None, recusa(403, "Acesso restrito a administradores.")
    nome = conn.execute(
        text("select nome from clientes where id = :c"), {"c": sessao["cliente_id"]}
    ).scalar_one()
    return nome, None


@router.get("/clientes")
def listar_clientes(authorization: Annotated[str | None, Header()] = None):
    with get_engine().begin() as conn:
        _, erro = _admin_da_sessao(conn, authorization)
        if erro:
            return erro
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


class NovoClienteIn(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    telefone: str = Field(max_length=30)
    email: str | None = Field(default=None, max_length=200)
    giros: int = Field(default=0, ge=0, le=500)
    motivo: str = Field(default="cadastro pelo painel admin", min_length=3, max_length=300)


@router.post("/clientes", status_code=201)
def cadastrar_cliente(body: NovoClienteIn, authorization: Annotated[str | None, Header()] = None):
    telefone = normalizar_telefone(body.telefone)
    if telefone is None:
        return recusa(422, "Telefone inválido. Informe DDD + número.")
    email = body.email.strip().lower() if body.email and body.email.strip() else None
    if email and not EMAIL_RE.match(email):
        return recusa(422, "E-mail inválido.")
    with get_engine().begin() as conn:
        operador, erro = _admin_da_sessao(conn, authorization)
        if erro:
            return erro
        if identificar_por_telefone(conn, telefone) is not None:
            return recusa(409, "Este telefone já está cadastrado. Use Bonificar no cliente.")
        # Checa a campanha antes de gravar: resposta de erro dentro do bloco commitaria o cliente sem giros.
        campanha = campanha_vigente(conn) if body.giros > 0 else None
        if body.giros > 0 and campanha is None:
            return recusa(409, "Não há campanha vigente para lançar giros.")
        cliente_id = conn.execute(
            text("""
                insert into clientes (nome, telefone, email, origem)
                values (:n, :t, :e, 'admin')
                returning id
            """),
            {"n": body.nome.strip(), "t": telefone, "e": email},
        ).scalar_one()
        vincular_telefone(conn, cliente_id, telefone)
        total = None
        if campanha is not None:
            travar_cliente(conn, cliente_id)
            registrar_manual(
                conn, cliente_id=cliente_id, campanha_id=campanha["id"],
                quantidade=body.giros, motivo=body.motivo.strip(), operador=operador,
            )
            total = saldo(conn, cliente_id, campanha["id"])
    return {"id": cliente_id, "giros": total}


class BonusIn(BaseModel):
    quantidade: int = Field(ge=1, le=500)
    motivo: str = Field(min_length=3, max_length=300)


@router.post("/clientes/{cliente_id}/giros", status_code=201)
def bonificar_cliente(cliente_id: int, body: BonusIn, authorization: Annotated[str | None, Header()] = None):
    with get_engine().begin() as conn:
        operador, erro = _admin_da_sessao(conn, authorization)
        if erro:
            return erro
        existe = conn.execute(text("select 1 from clientes where id = :c"), {"c": cliente_id}).first()
        if existe is None:
            return recusa(404, "Cliente não encontrado.")
        campanha = campanha_vigente(conn)
        if campanha is None:
            return recusa(409, "Não há campanha vigente para lançar giros.")
        travar_cliente(conn, cliente_id)
        lancamento = registrar_manual(
            conn, cliente_id=cliente_id, campanha_id=campanha["id"],
            quantidade=body.quantidade, motivo=body.motivo.strip(), operador=operador,
        )
        total = saldo(conn, cliente_id, campanha["id"])
    return {"id": lancamento, "giros": total}
