from sqlalchemy import text


def eh_admin(conn, cliente_id: int) -> bool:
    return conn.execute(
        text("select 1 from admins where cliente_id = :c"), {"c": cliente_id}
    ).first() is not None
