from sqlalchemy import text


def campanha_vigente(conn):
    """Campanha com data de hoje entre início e fim. Devolve None se não houver."""
    return conn.execute(
        text("""
            select id, fim from campanhas
            where now() between inicio and fim
            order by inicio desc
            limit 1
        """)
    ).mappings().first()
