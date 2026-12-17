"""Endpoints da roleta. O contrato de /codigo, /verificar e /girar segue roletaApi.ts do front."""

import hmac
import ipaddress
import logging
import re
from typing import Literal

from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy import text

from app.admins import eh_admin
from app.campanhas import campanha_vigente
from app.clientes import criar_cliente_roleta, identificar_por_telefone, vincular_telefone
from app.config import settings
from app.cupons import emitir_cupom
from app.db import get_engine
from app.geo import montar_geo, montar_geo_ip
from app.geo_ip import localizacao_por_ip
from app.giros import debitar_uso, preparar_cliente, saldo
from app.mail import EnvioEmailErro, enviar_codigo
from app.premios import sortear
from app.sessoes import criar_sessao_roleta, sessao_roleta_valida
from app.telefone import normalizar_telefone

_log = logging.getLogger("roleta")
from app.tokens import gerar_codigo, hash_segredo

router = APIRouter(prefix="/api/roleta", tags=["roleta"])

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
MAX_TENTATIVAS = 5


def recusa(status: int, mensagem: str) -> JSONResponse:
    # O front lê o campo "mensagem" do corpo de erro.
    return JSONResponse(status_code=status, content={"mensagem": mensagem})


def ip_do_cliente(request: Request) -> str | None:
    """IP do cliente, ou None se não for um endereço válido (a coluna é inet)."""
    host = request.client.host if request.client else None
    try:
        return str(ipaddress.ip_address(host)) if host else None
    except ValueError:
        return None


class CodigoIn(BaseModel):
    nome: str = Field(min_length=2, max_length=120)
    telefone: str = Field(max_length=30)
    email: str = Field(max_length=200)


@router.post("/codigo", status_code=202)
def pedir_codigo(body: CodigoIn):
    telefone = normalizar_telefone(body.telefone)
    # Sanitiza: sem espaços (inclusive no meio e invisíveis), minúsculas. Depois valida o formato com @.
    email = re.sub(r"[\s\u200b-\u200d\ufeff]+", "", body.email).lower()
    if telefone is None:
        return recusa(422, "Telefone inválido")
    if not EMAIL_RE.match(email):
        return recusa(422, "E-mail inválido")
    codigo = gerar_codigo()
    with get_engine().begin() as conn:
        conn.execute(
            text("""
                insert into codigos_verificacao (nome, telefone, email, codigo_hash, expira_em)
                values (:n, :t, :e, :h, now() + make_interval(mins => :ttl))
            """),
            {
                "n": body.nome.strip(),
                "t": telefone,
                "e": email,
                "h": hash_segredo(codigo),
                "ttl": settings.codigo_ttl_minutes,
            },
        )
    if settings.verificar_email:
        try:
            enviar_codigo(email=email, nome=body.nome.strip(), codigo=codigo)
        except EnvioEmailErro as exc:
            # Só o motivo técnico (status do MailerSend ou tipo de falha): sem e-mail nem código.
            _log.warning("envio do código de verificação falhou: %s", exc)
            if "campos: to" in str(exc):
                return recusa(400, "Não conseguimos enviar o código para esse e-mail. Confira se o endereço está certo.")
            return recusa(502, "Não foi possível enviar o código agora. Tente de novo.")
    return Response(status_code=202)


class VerificarIn(BaseModel):
    telefone: str = Field(max_length=30)
    codigo: str = Field(min_length=6, max_length=6)


@router.post("/verificar")
def verificar(body: VerificarIn):
    telefone = normalizar_telefone(body.telefone)
    if telefone is None:
        return recusa(422, "Telefone inválido")
    with get_engine().begin() as conn:
        pendente = conn.execute(
            text("""
                select id, nome, email, codigo_hash, tentativas
                from codigos_verificacao
                where telefone = :t and usado_em is null and expira_em > now()
                order by criado_em desc
                limit 1
                for update
            """),
            {"t": telefone},
        ).mappings().first()
        if pendente is None:
            return recusa(400, "Código expirado. Peça um novo código.")
        if pendente["tentativas"] >= MAX_TENTATIVAS:
            return recusa(429, "Muitas tentativas. Peça um novo código.")
        if settings.verificar_email and not hmac.compare_digest(bytes(pendente["codigo_hash"]), hash_segredo(body.codigo)):
            conn.execute(
                text("update codigos_verificacao set tentativas = tentativas + 1 where id = :id"),
                {"id": pendente["id"]},
            )
            return recusa(400, "Código incorreto")

        conn.execute(
            text("update codigos_verificacao set usado_em = now() where id = :id"),
            {"id": pendente["id"]},
        )
        # Se o telefone já é de um cliente da base, usa o cadastro dele.
        # O nome digitado só serve para saudação, não para decidir identidade.
        cliente = identificar_por_telefone(conn, telefone)
        if cliente is None:
            cliente_id = criar_cliente_roleta(
                conn, nome=pendente["nome"], telefone=telefone, email=pendente["email"]
            )
        else:
            cliente_id = cliente["id"]
            vincular_telefone(conn, cliente_id, telefone)
        token = criar_sessao_roleta(conn, cliente_id)
        admin = eh_admin(conn, cliente_id)
    return {"token": token, "admin": admin}


class TokenIn(BaseModel):
    token: str = Field(min_length=10, max_length=200)


@router.post("/estado")
def estado(body: TokenIn):
    """Saldo e primeiro nome para a tela inicial. Já aplica mínimo e bônus de faixa."""
    with get_engine().begin() as conn:
        sessao = sessao_roleta_valida(conn, body.token)
        if sessao is None:
            return recusa(401, "Sessão expirada. Entre novamente.")
        campanha = campanha_vigente(conn)
        if campanha is None:
            return recusa(409, "Promoção fora de vigência")
        preparar_cliente(conn, sessao["cliente_id"], campanha["id"])
        nome = conn.execute(
            text("select nome from clientes where id = :c"), {"c": sessao["cliente_id"]}
        ).scalar_one()
        total = saldo(conn, sessao["cliente_id"], campanha["id"])
    primeiro_nome = nome.split()[0] if nome else ""
    return {"nome": primeiro_nome, "saldo": total}


class GeoIn(BaseModel):
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    precisao_m: int | None = Field(default=None, ge=0)
    geo_status: Literal["ok", "negada", "indisponivel"] = "indisponivel"


def _geo_com_fallback(body: GeoIn, request: Request) -> dict:
    """GPS quando o cliente permitiu; senão, localização aproximada pelo IP (base offline)."""
    geo = montar_geo(body.latitude, body.longitude, body.precisao_m, body.geo_status)
    if geo["geo_status"] != "ok":
        aprox = localizacao_por_ip(ip_do_cliente(request))
        if aprox:
            geo = montar_geo_ip(*aprox)
    return geo


class EntradaIn(GeoIn):
    token: str | None = None


@router.post("/entrada", status_code=204)
def entrada(body: EntradaIn, request: Request):
    """Registra cada carregamento da roleta, com localização. Nunca bloqueia."""
    geo = _geo_com_fallback(body, request)
    with get_engine().begin() as conn:
        sessao = sessao_roleta_valida(conn, body.token) if body.token else None
        conn.execute(
            text("""
                insert into acessos
                  (cliente_id, sessao_id, ip, user_agent,
                   latitude, longitude, precisao_m, distancia_loja_m, geo_status)
                values (:c, :s, :ip, :ua, :lat, :lon, :prec, :dist, :gs)
            """),
            {
                "c": sessao["cliente_id"] if sessao else None,
                "s": sessao["id"] if sessao else None,
                "ip": ip_do_cliente(request),
                "ua": request.headers.get("user-agent"),
                "lat": geo["latitude"],
                "lon": geo["longitude"],
                "prec": geo["precisao_m"],
                "dist": geo["distancia_loja_m"],
                "gs": geo["geo_status"],
            },
        )
    return Response(status_code=204)


class GirarIn(GeoIn):
    token: str = Field(min_length=10, max_length=200)


@router.post("/girar")
def girar(body: GirarIn, request: Request):
    geo = _geo_com_fallback(body, request)
    with get_engine().begin() as conn:
        sessao = sessao_roleta_valida(conn, body.token)
        if sessao is None:
            return recusa(401, "Sessão expirada. Entre novamente.")
        campanha = campanha_vigente(conn)
        if campanha is None:
            return recusa(409, "Promoção fora de vigência")
        cliente_id = sessao["cliente_id"]
        preparar_cliente(conn, cliente_id, campanha["id"])
        if saldo(conn, cliente_id, campanha["id"]) < 1:
            return recusa(409, "Você não tem giros disponíveis")

        premio = sortear()
        giro_id = debitar_uso(
            conn,
            cliente_id=cliente_id,
            campanha_id=campanha["id"],
            sessao_id=sessao["id"],
            premio=premio.id,
            ip=ip_do_cliente(request),
            user_agent=request.headers.get("user-agent"),
            geo=geo,
        )
        cupom = None
        if premio.gera_cupom:
            cupom = emitir_cupom(
                conn,
                cliente_id=cliente_id,
                campanha_id=campanha["id"],
                giro_id=giro_id,
                premio=premio.id,
                expira_em=campanha["fim"],
            )

    resposta = {"premioId": premio.id}
    if cupom is not None:
        resposta["cupom"] = {
            "token": cupom["token"],
            "expiraEm": campanha["fim"].isoformat(),
        }
    return resposta
