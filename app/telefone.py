import re


def normalizar_telefone(valor) -> str | None:
    """Devolve DDD + número só com dígitos, ou None se não puder ser usado como chave.

    Não aceita 0800 (central, não é do cliente) nem número sem DDD.
    """
    digitos = re.sub(r"\D", "", str(valor or ""))
    if len(digitos) in (12, 13) and digitos.startswith("55"):
        digitos = digitos[2:]
    if len(digitos) not in (10, 11):
        return None
    if digitos.startswith("0") or digitos.startswith("800"):
        return None
    if len(digitos) == 11 and digitos[2] != "9":  # celular começa com 9
        return None
    return digitos
