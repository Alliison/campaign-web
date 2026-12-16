from sqlalchemy import text

from app.config import settings
from app.cupons import resgatar
from app.tokens import gerar_token_sessao, hash_segredo


def criar_sessao_roleta(conn, cliente_id: int) -> str:
    """Devolve o token bruto (vai para o cliente). No banco fica só o HMAC."""
    bruto = gerar_token_sessao()
    conn.execute(
        text("""
            insert into sessoes_roleta (token_hash, cliente_id, expira_em)
            values (:h, :c, now() + make_interval(mins => :ttl))
        """),
        {"h": hash_segredo(bruto), "c": cliente_id, "ttl": settings.sessao_roleta_ttl_minutes},
    )
    return bruto


def sessao_roleta_valida(conn, bruto: str):
    """Valida a sessão e renova o prazo a cada uso (o cliente só perde a sessão após ficar parado pelo TTL)."""
    return conn.execute(
        text("""
            update sessoes_roleta
               set expira_em = now() + make_interval(mins => :ttl)
             where token_hash = :h and expira_em > now()
            returning id, cliente_id
        """),
        {"h": hash_segredo(bruto), "ttl": settings.sessao_roleta_ttl_minutes},
    ).mappings().first()


def criar_sessao_resgate(conn, *, cupom_id: int, autorizado_por: str) -> str:
    """Autorização do caixa para resgatar um cupom pelo link (delivery)."""
    bruto = gerar_token_sessao()
    conn.execute(
        text("""
            insert into sessoes_resgate (token_hash, cupom_id, autorizado_por, expira_em)
            values (:h, :cupom, :por, now() + make_interval(mins => :ttl))
        """),
        {
            "h": hash_segredo(bruto),
            "cupom": cupom_id,
            "por": autorizado_por,
            "ttl": settings.link_ttl_minutes,
        },
    )
    return bruto


def consumir_sessao_resgate(conn, bruto: str) -> dict | None:
    """Usa o link: resgata o cupom e marca a sessão como usada, na mesma transação."""
    sessao = conn.execute(
        text("""
            select id, cupom_id from sessoes_resgate
            where token_hash = :h and usada_em is null and expira_em > now()
            for update
        """),
        {"h": hash_segredo(bruto)},
    ).mappings().first()
    if sessao is None:
        return None
    resultado = resgatar(
        conn, cupom_id=sessao["cupom_id"], forma="link", operador="cliente (link)"
    )
    if resultado is None:
        return None
    conn.execute(
        text("update sessoes_resgate set usada_em = now() where id = :id"),
        {"id": sessao["id"]},
    )
    return resultado
