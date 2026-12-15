"""Livro-razão de giros: créditos, consumos e descontos manuais.

Regras de negócio:
- mínimo e bônus de faixa creditados nunca são descontados;
- só giros manuais podem ser descontados pelo painel;
- o bônus de faixa não é cumulativo: vale a maior faixa atingida, e só a diferença é creditada;
- o bônus por uso usa a regra vigente no momento do resgate.
"""

from sqlalchemy import text


def travar_cliente(conn, cliente_id: int) -> None:
    """Trava o cliente até o fim da transação, para que dois giros não gastem o mesmo saldo."""
    conn.execute(text("select id from clientes where id = :c for update"), {"c": cliente_id})


def _regra_vigente(conn, campanha_id: int, tipo: str):
    """Regras sem faixa (mínimo e uso) têm total_min nulo."""
    return conn.execute(
        text("""
            select id, giros from regras_giros
            where campanha_id = :camp and tipo = :tipo
              and total_min is null and vigente_ate is null
        """),
        {"camp": campanha_id, "tipo": tipo},
    ).mappings().first()


def garantir_minimo(conn, cliente_id: int, campanha_id: int) -> None:
    regra = _regra_vigente(conn, campanha_id, "minimo")
    if regra is None:
        return
    conn.execute(
        text("""
            insert into giros_lancamentos (cliente_id, campanha_id, tipo, quantidade, regra_id)
            values (:c, :camp, 'minimo', :q, :r)
            on conflict (cliente_id, campanha_id) where tipo = 'minimo' do nothing
        """),
        {"c": cliente_id, "camp": campanha_id, "q": regra["giros"], "r": regra["id"]},
    )


def aplicar_bonus_faixa(conn, cliente_id: int, campanha_id: int) -> int:
    """Credita só a diferença entre o que a faixa atual dá e o que já foi concedido."""
    gasto = conn.execute(
        text("select total_gasto from clientes where id = :c"), {"c": cliente_id}
    ).scalar_one()
    faixa = conn.execute(
        text("""
            select id, giros from regras_giros
            where campanha_id = :camp and tipo = 'faixa'
              and vigente_ate is null and total_min <= :gasto
            order by total_min desc
            limit 1
        """),
        {"camp": campanha_id, "gasto": gasto},
    ).mappings().first()
    if faixa is None:
        return 0
    concedido = conn.execute(
        text("""
            select coalesce(sum(quantidade), 0) from giros_lancamentos
            where cliente_id = :c and campanha_id = :camp and tipo = 'bonus_faixa'
        """),
        {"c": cliente_id, "camp": campanha_id},
    ).scalar_one()
    delta = faixa["giros"] - int(concedido)
    if delta <= 0:
        return 0
    conn.execute(
        text("""
            insert into giros_lancamentos (cliente_id, campanha_id, tipo, quantidade, regra_id)
            values (:c, :camp, 'bonus_faixa', :q, :r)
        """),
        {"c": cliente_id, "camp": campanha_id, "q": delta, "r": faixa["id"]},
    )
    return delta


def preparar_cliente(conn, cliente_id: int, campanha_id: int) -> None:
    """Trava o cliente e garante mínimo e bônus de faixa atualizados."""
    travar_cliente(conn, cliente_id)
    garantir_minimo(conn, cliente_id, campanha_id)
    aplicar_bonus_faixa(conn, cliente_id, campanha_id)


def saldo(conn, cliente_id: int, campanha_id: int) -> int:
    return int(
        conn.execute(
            text("""
                select coalesce(sum(quantidade), 0) from giros_lancamentos
                where cliente_id = :c and campanha_id = :camp
            """),
            {"c": cliente_id, "camp": campanha_id},
        ).scalar_one()
    )


def saldo_manual(conn, cliente_id: int, campanha_id: int) -> int:
    return int(
        conn.execute(
            text("""
                select coalesce(sum(quantidade), 0) from giros_lancamentos
                where cliente_id = :c and campanha_id = :camp and tipo = 'manual'
            """),
            {"c": cliente_id, "camp": campanha_id},
        ).scalar_one()
    )


def debitar_uso(
    conn,
    *,
    cliente_id: int,
    campanha_id: int,
    sessao_id: int | None,
    premio: str,
    ip: str | None,
    user_agent: str | None,
    geo: dict,
) -> int:
    """Consome um giro ao girar e registra de onde (ip, aparelho, localização)."""
    return conn.execute(
        text("""
            insert into giros_lancamentos
              (cliente_id, campanha_id, tipo, quantidade, sessao_id, premio,
               ip, user_agent, latitude, longitude, precisao_m, distancia_loja_m, geo_status)
            values
              (:c, :camp, 'uso', -1, :sessao, :premio,
               :ip, :ua, :lat, :lon, :prec, :dist, :gs)
            returning id
        """),
        {
            "c": cliente_id,
            "camp": campanha_id,
            "sessao": sessao_id,
            "premio": premio,
            "ip": ip,
            "ua": user_agent,
            "lat": geo["latitude"],
            "lon": geo["longitude"],
            "prec": geo["precisao_m"],
            "dist": geo["distancia_loja_m"],
            "gs": geo["geo_status"],
        },
    ).scalar_one()


def registrar_manual(
    conn,
    *,
    cliente_id: int,
    campanha_id: int,
    quantidade: int,
    motivo: str,
    operador: str,
) -> int | None:
    """Lança crédito ou desconto manual. Desconto só pode tirar giros manuais.

    Devolve None se o desconto não tiver saldo manual suficiente.
    """
    if quantidade < 0 and saldo_manual(conn, cliente_id, campanha_id) + quantidade < 0:
        return None
    return conn.execute(
        text("""
            insert into giros_lancamentos
              (cliente_id, campanha_id, tipo, quantidade, motivo, operador)
            values (:c, :camp, 'manual', :q, :m, :op)
            returning id
        """),
        {
            "c": cliente_id,
            "camp": campanha_id,
            "q": quantidade,
            "m": motivo,
            "op": operador,
        },
    ).scalar_one()


def creditar_bonus_uso(conn, cliente_id: int, campanha_id: int, cupom_id: int) -> int:
    """Credita o bônus por uso da regra vigente. No máximo um por cupom."""
    regra = _regra_vigente(conn, campanha_id, "uso")
    if regra is None:
        return 0
    conn.execute(
        text("""
            insert into giros_lancamentos
              (cliente_id, campanha_id, tipo, quantidade, regra_id, cupom_id)
            values (:c, :camp, 'bonus_uso', :q, :r, :cupom)
            on conflict (cupom_id) where tipo = 'bonus_uso' do nothing
        """),
        {
            "c": cliente_id,
            "camp": campanha_id,
            "q": regra["giros"],
            "r": regra["id"],
            "cupom": cupom_id,
        },
    )
    return regra["giros"]
