import secrets
from typing import NamedTuple


class Premio(NamedTuple):
    id: str
    peso: int
    gera_cupom: bool


# PESOS SÃO PLACEHOLDER. Confirmar com o cliente antes de ir para produção.
PREMIOS = (
    Premio("promocode-1", 40, True),
    Premio("promocode-2", 25, True),
    Premio("promocode-5", 10, True),
    Premio("desconto", 15, True),
    Premio("nada", 10, False),
)

_rng = secrets.SystemRandom()


def sortear() -> Premio:
    return _rng.choices(PREMIOS, weights=[p.peso for p in PREMIOS], k=1)[0]
