from sqlalchemy import text


def identificar_por_telefone(conn, telefone: str) -> dict | None:
    """Acha o cliente pelo telefone. Se houver mais de um, fica o cadastro mais recente."""
    row = conn.execute(
        text("""
            select c.id, c.nome
            from clientes c
            join cliente_telefones ct on ct.cliente_id = c.id
            where ct.telefone = :t
            order by c.data_cadastro desc nulls last, c.id desc
            limit 1
        """),
        {"t": telefone},
    ).mappings().first()
    return dict(row) if row else None


def vincular_telefone(conn, cliente_id: int, telefone: str) -> None:
    conn.execute(
        text("""
            insert into cliente_telefones (cliente_id, telefone) values (:c, :t)
            on conflict (cliente_id, telefone) do update set ultima_vez = now()
        """),
        {"c": cliente_id, "t": telefone},
    )


def criar_cliente_roleta(conn, *, nome: str, telefone: str, email: str | None) -> int:
    cliente_id = conn.execute(
        text("""
            insert into clientes (nome, telefone, email, origem)
            values (:n, :t, :e, 'roleta')
            returning id
        """),
        {"n": nome, "t": telefone, "e": email},
    ).scalar_one()
    vincular_telefone(conn, cliente_id, telefone)
    return cliente_id
