"""Testes sem banco."""

import json
import re

import httpx
import pytest

from app.geo import distancia_m
from app.mail import EnvioEmailErro, MailerSendSender
from app.premios import PREMIOS, sortear
from app.telefone import normalizar_telefone
from app.tokens import ALFABETO_CUPOM, gerar_cupom_token, gerar_codigo


def _sender(handler):
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return MailerSendSender(
        api_key="chave-de-teste",
        from_email="codigo@exemplo.com",
        from_name="Tico's Pizzaria",
        logo_url="https://exemplo.com/logo.png",
        link_url="https://exemplo.com/roleta",
        client=client,
    )


def test_envio_mailersend_monta_payload_e_escapa_nome():
    capturado = {}

    def handler(request):
        capturado["auth"] = request.headers["authorization"]
        capturado["corpo"] = json.loads(request.content)
        return httpx.Response(202)

    _sender(handler).enviar_codigo(
        email="ana@exemplo.com", nome="<script>x</script>", codigo="482915"
    )
    corpo = capturado["corpo"]
    assert capturado["auth"] == "Bearer chave-de-teste"
    assert corpo["to"] == [{"email": "ana@exemplo.com", "name": "<script>x</script>"}]
    assert corpo["from"]["email"] == "codigo@exemplo.com"
    assert "482915" in corpo["html"]
    assert "<script>x</script>" not in corpo["html"]  # nome escapado no HTML
    assert "&lt;script&gt;" in corpo["html"]
    assert "{{" not in corpo["html"]  # sem placeholder sobrando


def test_envio_mailersend_falha_sem_vazar_chave():
    sender = _sender(lambda request: httpx.Response(401, json={"message": "unauthorized"}))
    with pytest.raises(EnvioEmailErro) as erro:
        sender.enviar_codigo(email="ana@exemplo.com", nome="Ana", codigo="123456")
    assert "401" in str(erro.value)
    assert "chave-de-teste" not in str(erro.value)


def test_envio_exige_chave_e_remetente():
    with pytest.raises(EnvioEmailErro):
        MailerSendSender(
            api_key="", from_email="", from_name="x", logo_url="", link_url="", client=None
        )


def test_normaliza_celular_com_mascara():
    assert normalizar_telefone("(11) 91234-5678") == "11912345678"


def test_normaliza_com_codigo_do_pais():
    assert normalizar_telefone("+55 11 91234-5678") == "11912345678"


def test_aceita_fixo_com_ddd():
    assert normalizar_telefone("(12) 3456-7890") == "1234567890"


def test_recusa_0800():
    assert normalizar_telefone("0800 123 4567") is None
    assert normalizar_telefone("800 123 4567") is None


def test_recusa_sem_ddd():
    assert normalizar_telefone("91234-5678") is None


def test_recusa_celular_sem_nono_digito():
    assert normalizar_telefone("(11) 81234-5678") is None


def test_token_de_cupom_tem_5_caracteres_do_alfabeto_certo():
    for _ in range(500):
        token = gerar_cupom_token()
        assert len(token) == 5
        assert all(c in ALFABETO_CUPOM for c in token)
        assert not re.search(r"[01IOL]", token)


def test_alfabeto_do_cupom_tem_31_caracteres():
    assert len(ALFABETO_CUPOM) == 31
    assert len(set(ALFABETO_CUPOM)) == 31


def test_codigo_de_email_tem_6_digitos():
    for _ in range(100):
        assert re.fullmatch(r"\d{6}", gerar_codigo())


def test_distancia_zero_no_mesmo_ponto():
    assert distancia_m(-23.5, -46.6, -23.5, -46.6) == 0


def test_distancia_aproximada():
    # 0,001 grau de longitude no equador é cerca de 111 m
    assert 105 <= distancia_m(0, 0, 0, 0.001) <= 115


def test_sorteio_so_devolve_premios_validos():
    ids = {p.id for p in PREMIOS}
    for _ in range(200):
        assert sortear().id in ids
