"""Endpoints do painel de gestão. Protegidos por STAFF_TOKEN e X-Operador."""

from decimal import Decimal
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import text

from app.auth import exigir_staff
from app.campanhas import campanha_vigente
from app.clientes import identificar_por_telefone
from app.db import get_engine
from app.giros import registrar_manual, saldo, travar_cliente
from app.telefone import normalizar_telefone

router = APIRouter(prefix="/api/painel", tags=["painel"])


@router.get("/clientes")
def buscar_cliente(telefone: str = Query(min_length=8, max_length=30), _: str = Depends(exigir_staff)):
    numero = normalizar_telefone(telefone)
    if numero is None:
        raise HTTPException(status_code=422, detail="Telefone inválido")
    with get_engine().begin() as conn:
        cliente = identificar_por_telefone(conn, numero)
        if cliente is None:
            raise HTTPException(status_code=404, detail="Cliente não encontrado")
        campanha = campanha_vigente(conn)
        total = saldo(conn, cliente["id"], campanha["id"]) if campanha else None
    return {"cliente_id": cliente["id"], "nome": cliente["nome"], "saldo": total}


class ManualIn(BaseModel):
    cliente_id: int
    campanha_id: int
    quantidade: int = Field(description="positivo credita; negativo desconta só giros manuais")
    motivo: str = Field(min_length=3, max_length=300)


@router.post("/giros/manual", status_code=201)
def lancar_manual(body: ManualIn, operador: str = Depends(exigir_staff)):
    if body.quantidade == 0:
        raise HTTPException(status_code=422, detail="quantidade não pode ser zero")
    with get_engine().begin() as conn:
        existe = conn.execute(
            text("select 1 from clientes where id = :c"), {"c": body.cliente_id}
        ).first()
        if existe is None:
            raise HTTPException(status_code=404, detail="Cliente não encontrado")
        travar_cliente(conn, body.cliente_id)
        lancamento = registrar_manual(
            conn,
            cliente_id=body.cliente_id,
            campanha_id=body.campanha_id,
            quantidade=body.quantidade,
            motivo=body.motivo,
            operador=operador,
        )
        if lancamento is None:
            raise HTTPException(
                status_code=409,
                detail="Só é possível descontar giros manuais, e não há saldo manual suficiente",
            )
        novo_saldo = saldo(conn, body.cliente_id, body.campanha_id)
    return {"id": lancamento, "saldo": novo_saldo}


class RegraIn(BaseModel):
    campanha_id: int
    tipo: Literal["minimo", "faixa", "uso"]
    total_min: Decimal | None = None
    giros: int = Field(gt=0, le=1000)


@router.post("/regras", status_code=201)
def nova_regra(body: RegraIn, operador: str = Depends(exigir_staff)):
    """Troca a regra vigente. A anterior é fechada, não apagada. Vale só para frente."""
    if (body.tipo == "faixa") != (body.total_min is not None):
        raise HTTPException(
            status_code=422,
            detail="faixa exige total_min; mínimo e uso não podem ter total_min",
        )
    with get_engine().begin() as conn:
        conn.execute(
            text("""
                update regras_giros set vigente_ate = now()
                where campanha_id = :camp and tipo = :tipo and vigente_ate is null
                  and total_min is not distinct from :tm
            """),
            {"camp": body.campanha_id, "tipo": body.tipo, "tm": body.total_min},
        )
        regra_id = conn.execute(
            text("""
                insert into regras_giros (campanha_id, tipo, total_min, giros, criada_por)
                values (:camp, :tipo, :tm, :giros, :por)
                returning id
            """),
            {
                "camp": body.campanha_id,
                "tipo": body.tipo,
                "tm": body.total_min,
                "giros": body.giros,
                "por": operador,
            },
        ).scalar_one()
    return {"id": regra_id}
