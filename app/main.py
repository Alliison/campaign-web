from fastapi import FastAPI
from sqlalchemy import text

from app.db import get_engine
from app.routers import admin, caixa, link, painel, roleta

app = FastAPI(title="Roleta Tico's API", version="0.1.0")

app.include_router(roleta.router)
app.include_router(admin.router)
app.include_router(caixa.router)
app.include_router(painel.router)
app.include_router(link.router)


@app.get("/health")
def health():
    with get_engine().connect() as conn:
        conn.execute(text("select 1"))
    return {"ok": True}
