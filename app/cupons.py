from sqlalchemy import text

from app.giros import creditar_bonus_uso
from app.tokens import gerar_cupom_token


def emitir_cupom(conn, *, cliente_id: int, campanha_id: int, giro_id: int, premio: str, expira_em) -> dict:
    """Cria o cupom com token único de 5 caracteres."""
    for _ in range(20):
        row = conn.execute(
            text("""
                insert into cupons (cliente_id, campanha_id, giro_id, token, premio, expira_em)
                values (:c, :camp, :g, :t, :p, :exp)
                on conflict (token) do nothing
                returning id, token
            """),
            {
                "c": cliente_id,
                "camp": campanha_id,
                "g": giro_id,
                "t": gerar_cupom_token(),
                "p": premio,
                "exp": expira_em,
            },
        ).mappings().first()
        if row is not None:
            return dict(row)
    raise RuntimeError("não foi possível gerar um token de cupom único")


def buscar_cupom(conn, token: str):
    return conn.execute(
        text("""
            select id, premio, status, expira_em > now() as valido
            from cupons where token = :t
        """),
        {"t": token},
    ).mappings().first()


def resgatar(conn, *, cupom_id: int, forma: str, operador: str) -> dict | None:
    """Marca o cupom como resgatado e credita o bônus por uso.

    Devolve None se o cupom não estiver ativo ou estiver expirado.
    O UPDATE condicional garante que só um resgate vence, mesmo em corrida.
    """
    row = conn.execute(
        text("""
            update cupons
               set status = 'resgatado', resgatado_em = now(),
                   resgatado_por = :op, forma = :forma
             where id = :id and status = 'ativo' and expira_em > now()
            returning id, cliente_id, campanha_id, premio
        """),
        {"id": cupom_id, "op": operador, "forma": forma},
    ).mappings().first()
    if row is None:
        return None
    bonus = creditar_bonus_uso(conn, row["cliente_id"], row["campanha_id"], row["id"])
    return {"cupom_id": row["id"], "premio": row["premio"], "bonus_giros": bonus}


def motivo_recusa(conn, cupom_id: int) -> str:
    row = conn.execute(
        text("select status, expira_em > now() as valido from cupons where id = :id"),
        {"id": cupom_id},
    ).mappings().first()
    if row["status"] == "resgatado":
        return "Cupom já foi resgatado"
    if row["status"] == "cancelado":
        return "Cupom cancelado"
    if not row["valido"] or row["status"] == "expirado":
        return "Cupom expirado"
    return "Cupom indisponível"
