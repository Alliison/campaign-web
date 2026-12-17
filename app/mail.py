"""Envio do código de verificação da roleta.

Backends (MAIL_BACKEND):
- mailersend: envia pela API da MailerSend (produção);
- log: imprime o código no console (só desenvolvimento);
- memoria: guarda o último envio (testes).
"""

import html
import logging
from pathlib import Path

import httpx

from app.config import settings

log = logging.getLogger("roleta.mail")

# Preenchido só pelo backend "memoria", que os testes leem.
ULTIMO_ENVIO: dict = {}

MAILERSEND_URL = "https://api.mailersend.com/v1/email"
TEMPLATE = Path(__file__).parent / "templates" / "codigo-roleta.html"


class EnvioEmailErro(RuntimeError):
    """Falha ao entregar o e-mail. Não expõe a chave nem o corpo da resposta."""


class MailerSendSender:
    def __init__(
        self,
        *,
        api_key: str,
        from_email: str,
        from_name: str,
        logo_url: str,
        link_url: str,
        client: httpx.Client | None = None,
    ) -> None:
        if not api_key or not from_email:
            raise EnvioEmailErro("MAILERSEND_API_KEY e MAIL_FROM_EMAIL são obrigatórios")
        self._api_key = api_key
        self._from_email = from_email
        self._from_name = from_name
        self._logo_url = logo_url
        self._link_url = link_url
        self._client = client or httpx.Client(timeout=10)

    def _html(self, nome: str, codigo: str) -> str:
        modelo = TEMPLATE.read_text(encoding="utf-8")
        # O nome vem do formulário: tem que ser escapado antes de entrar no HTML.
        return (
            modelo.replace("{{nome}}", html.escape(nome))
            .replace("{{codigo}}", html.escape(codigo))
            .replace("{{logo}}", html.escape(self._logo_url, quote=True))
            .replace("{{link}}", html.escape(self._link_url, quote=True))
        )

    def _postar(self, corpo: dict) -> httpx.Response:
        try:
            return self._client.post(
                MAILERSEND_URL,
                json=corpo,
                headers={
                    "Authorization": f"Bearer {self._api_key}",
                    "Accept": "application/json",
                },
            )
        except httpx.HTTPError as exc:
            raise EnvioEmailErro(f"falha de rede ao enviar: {type(exc).__name__}") from exc

    def enviar_codigo(self, *, email: str, nome: str, codigo: str) -> None:
        corpo = {
            "from": {"email": self._from_email, "name": self._from_name},
            "to": [{"email": email, "name": nome}],
            "subject": "Seu código de verificação",
            "html": self._html(nome, codigo),
            "text": (
                f"Oi, {nome}! Digite o código {codigo} na roleta para continuar. "
                "Se você não pediu este código, ignore este e-mail."
            ),
            # Sem rastreamento: pixels e links reescritos pesam contra a entrega.
            "settings": {"track_clicks": False, "track_opens": False, "track_content": False},
        }
        resposta = self._postar(corpo)
        if resposta.status_code == 422 and _campos_recusados(resposta) == " (campos: to)":
            # O nome do destinatário pode ser o problema: tenta de novo só com o e-mail.
            corpo["to"] = [{"email": email}]
            resposta = self._postar(corpo)
        if resposta.status_code != 202:
            raise EnvioEmailErro(f"MailerSend respondeu {resposta.status_code}{_campos_recusados(resposta)}")


def _campos_recusados(resposta: httpx.Response) -> str:
    """Só os nomes dos campos recusados pelo MailerSend (sem os valores, que são dados pessoais)."""
    try:
        corpo = resposta.json()
    except ValueError:
        return ""
    erros = corpo.get("errors") if isinstance(corpo, dict) else None
    if not isinstance(erros, dict) or not erros:
        return ""
    return " (campos: " + ", ".join(sorted(erros)) + ")"


def enviar_codigo(*, email: str, nome: str, codigo: str) -> None:
    backend = settings.mail_backend
    if backend == "memoria":
        ULTIMO_ENVIO.update(email=email, codigo=codigo)
        return
    if backend == "log":
        log.warning("[DEV] código de verificação para %s: %s", email, codigo)
        return
    if backend == "mailersend":
        MailerSendSender(
            api_key=settings.mailersend_api_key,
            from_email=settings.mail_from_email,
            from_name=settings.mail_from_name,
            logo_url=settings.mail_logo_url,
            link_url=f"{settings.front_url}/roleta",
        ).enviar_codigo(email=email, nome=nome, codigo=codigo)
        return
    raise EnvioEmailErro(f"MAIL_BACKEND desconhecido: {backend}")
