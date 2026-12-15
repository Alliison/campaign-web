"""Testes de fluxo contra o Postgres de teste (precisa TEST_DATABASE_URL)."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.campanhas import campanha_vigente
from app.cupons import emitir_cupom, resgatar
from app.db import get_engine
from app.geo import montar_geo
from app.giros import debitar_uso, preparar_cliente, saldo
from app.main import app
from app.mail import ULTIMO_ENVIO
from app.sessoes import criar_sessao_resgate, criar_sessao_roleta

pytestmark = pytest.mark.usefixtures("limpo")

client = TestClient(app)
STAFF = {"X-Staff-Token": "teste-staff", "X-Operador": "teste"}


@pytest.fixture
def campanha():
    with get_engine().begin() as conn:
        return conn.execute(
            text("""
                insert into campanhas (nome, inicio, fim)
                values ('Teste', now() - interval '1 day', now() + interval '30 days')
                returning id
            """)
        ).scalar_one()


def regra(conn, campanha_id, tipo, giros, total_min=None):
    conn.execute(
        text("""
            insert into regras_giros (campanha_id, tipo, total_min, giros)
            values (:c, :t, :m, :g)
        """),
        {"c": campanha_id, "t": tipo, "m": total_min, "g": giros},
    )


def novo_cliente(conn, *, tel="11912345678", total=0, nome="MARIA SILVA"):
    cid = conn.execute(
        text("""
            insert into clientes (nome, telefone, total_gasto, origem)
            values (:n, :t, :tot, 'base_2026') returning id
        """),
        {"n": nome, "t": tel, "tot": total},
    ).scalar_one()
    conn.execute(
        text("insert into cliente_telefones (cliente_id, telefone) values (:c, :t)"),
        {"c": cid, "t": tel},
    )
    return cid


def _geo_vazio():
    return montar_geo(None, None, None, "indisponivel")


def _cupom_para(conn, cliente_id, campanha_id):
    giro = debitar_uso(
        conn,
        cliente_id=cliente_id,
        campanha_id=campanha_id,
        sessao_id=None,
        premio="desconto",
        ip=None,
        user_agent=None,
        geo=_geo_vazio(),
    )
    fim = campanha_vigente(conn)["fim"]
    return emitir_cupom(
        conn,
        cliente_id=cliente_id,
        campanha_id=campanha_id,
        giro_id=giro,
        premio="desconto",
        expira_em=fim,
    )["id"]


def test_minimo_e_lancado_uma_vez(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 2)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
        preparar_cliente(conn, cid, campanha)
        assert saldo(conn, cid, campanha) == 2


def test_bonus_faixa_credita_so_a_diferenca_e_nao_reduz(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "faixa", 3, total_min=100)
        regra(conn, campanha, "faixa", 5, total_min=500)
        cid = novo_cliente(conn, total=150)
        preparar_cliente(conn, cid, campanha)
        assert saldo(conn, cid, campanha) == 3

        conn.execute(text("update clientes set total_gasto = 600 where id = :c"), {"c": cid})
        preparar_cliente(conn, cid, campanha)
        assert saldo(conn, cid, campanha) == 5

        # Reduz a faixa de 500 para 4: a versão antiga é fechada e a nova vale para frente
        conn.execute(
            text("""
                update regras_giros set vigente_ate = now()
                where campanha_id = :c and tipo = 'faixa' and total_min = 500 and vigente_ate is null
            """),
            {"c": campanha},
        )
        regra(conn, campanha, "faixa", 4, total_min=500)
        preparar_cliente(conn, cid, campanha)
        assert saldo(conn, cid, campanha) == 5


def test_desconto_manual_nao_tira_minimo(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 2)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
    r = client.post(
        "/api/painel/giros/manual",
        json={"cliente_id": cid, "campanha_id": campanha, "quantidade": -1, "motivo": "teste"},
        headers=STAFF,
    )
    assert r.status_code == 409


def test_manual_credita_e_depois_desconta_so_o_manual(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 2)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
    payload = {"cliente_id": cid, "campanha_id": campanha, "quantidade": 3, "motivo": "cortesia"}
    assert client.post("/api/painel/giros/manual", json=payload, headers=STAFF).status_code == 201
    payload["quantidade"] = -2
    assert client.post("/api/painel/giros/manual", json=payload, headers=STAFF).status_code == 201
    payload["quantidade"] = -2  # só resta 1 manual
    assert client.post("/api/painel/giros/manual", json=payload, headers=STAFF).status_code == 409


def test_giro_consome_e_recusa_sem_saldo(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 1)
        cid = novo_cliente(conn)
        bruto = criar_sessao_roleta(conn, cid)
    r1 = client.post("/api/roleta/girar", json={"token": bruto})
    assert r1.status_code == 200
    assert "premioId" in r1.json()
    r2 = client.post("/api/roleta/girar", json={"token": bruto})
    assert r2.status_code == 409
    assert "mensagem" in r2.json()


def test_cupom_resgata_uma_vez_e_credita_bonus_uma_vez(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 1)
        regra(conn, campanha, "uso", 2)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
        cupom = _cupom_para(conn, cid, campanha)
        primeiro = resgatar(conn, cupom_id=cupom, forma="caixa", operador="caixa-1")
        assert primeiro["bonus_giros"] == 2
        assert resgatar(conn, cupom_id=cupom, forma="caixa", operador="caixa-1") is None
        # mínimo 1, uso -1, bônus de uso +2
        assert saldo(conn, cid, campanha) == 2


def test_caixa_resgata_pelo_token(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 1)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
        cupom = _cupom_para(conn, cid, campanha)
        token = conn.execute(
            text("select token from cupons where id = :i"), {"i": cupom}
        ).scalar_one()
    r = client.post(f"/api/caixa/cupons/{token}/resgate", headers=STAFF)
    assert r.status_code == 200
    assert client.post(f"/api/caixa/cupons/{token}/resgate", headers=STAFF).status_code == 409


def test_link_de_delivery_e_uso_unico(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 1)
        cid = novo_cliente(conn)
        preparar_cliente(conn, cid, campanha)
        cupom = _cupom_para(conn, cid, campanha)
        bruto = criar_sessao_resgate(conn, cupom_id=cupom, autorizado_por="caixa-1")
    r1 = client.get(f"/api/resgate-link/{bruto}", follow_redirects=False)
    assert r1.status_code == 302
    assert "resgate=ok" in r1.headers["location"]
    r2 = client.get(f"/api/resgate-link/{bruto}", follow_redirects=False)
    assert "resgate=erro" in r2.headers["location"]


def test_fluxo_codigo_verificar_estado_usa_cadastro_da_base(campanha):
    with get_engine().begin() as conn:
        regra(conn, campanha, "minimo", 2)
        novo_cliente(conn, tel="11912345678", nome="MARIA SILVA")

    r = client.post(
        "/api/roleta/codigo",
        json={"nome": "Ana Souza", "telefone": "(11) 91234-5678", "email": "ana@example.com"},
    )
    assert r.status_code == 202

    r = client.post(
        "/api/roleta/verificar",
        json={"telefone": "11912345678", "codigo": ULTIMO_ENVIO["codigo"]},
    )
    assert r.status_code == 200
    token = r.json()["token"]

    r = client.post("/api/roleta/estado", json={"token": token})
    assert r.status_code == 200
    # Nome só para saudação: fica o da base, não o digitado
    assert r.json() == {"nome": "MARIA", "saldo": 2}


def test_codigo_errado_conta_tentativa(campanha):
    client.post(
        "/api/roleta/codigo",
        json={"nome": "Ana Souza", "telefone": "11912345678", "email": "ana@example.com"},
    )
    errado = "000000" if ULTIMO_ENVIO["codigo"] != "000000" else "111111"
    r = client.post("/api/roleta/verificar", json={"telefone": "11912345678", "codigo": errado})
    assert r.status_code == 400
    assert "mensagem" in r.json()


def test_entrada_grava_localizacao_e_distancia(campanha):
    r = client.post(
        "/api/roleta/entrada",
        json={"latitude": -23.5505, "longitude": -46.6333, "precisao_m": 12, "geo_status": "ok"},
    )
    assert r.status_code == 204
    with get_engine().connect() as conn:
        linha = conn.execute(
            text("select distancia_loja_m, geo_status from acessos")
        ).mappings().one()
    assert linha["distancia_loja_m"] == 0
    assert linha["geo_status"] == "ok"
