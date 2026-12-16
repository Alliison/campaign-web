import secrets
from typing import NamedTuple


class Premio(NamedTuple):
    id: str
    peso: int
    gera_cupom: bool


# Chances iguais por enquanto (cliente pediu assim). Todo giro ganha um prêmio com cupom.
# Ordem = ordem das fatias na roleta (ver front: src/lib/roleta.ts).
PREMIOS = (
    Premio("borda-gratis", 20, True),
    Premio("entrega-gratis", 20, True),
    Premio("desconto-5", 20, True),
    Premio("desconto-10", 20, True),
    Premio("desconto-15", 20, True),
)

_rng = secrets.SystemRandom()


def sortear() -> Premio:
    return _rng.choices(PREMIOS, weights=[p.peso for p in PREMIOS], k=1)[0]
