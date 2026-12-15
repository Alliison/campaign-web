from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg://ticos:ticos@localhost:5432/ticos"
    staff_token: str = ""
    hash_secret: str = ""
    api_public_url: str = "http://localhost:8000"
    front_url: str = "http://localhost:8080"
    link_ttl_minutes: int = 5
    codigo_ttl_minutes: int = 10
    sessao_roleta_ttl_minutes: int = 30
    loja_latitude: float = 0.0
    loja_longitude: float = 0.0
    mail_backend: str = "log"  # log | memoria (testes) | mailersend
    mailersend_api_key: str = ""
    mail_from_email: str = ""  # remetente verificado na MailerSend
    mail_from_name: str = "Tico's Pizzaria"
    mail_logo_url: str = ""  # URL pública da logo (e-mail não carrega arquivo local)


settings = Settings()
