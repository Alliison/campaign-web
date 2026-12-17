import math

from app.config import settings


def distancia_m(lat1: float, lon1: float, lat2: float, lon2: float) -> int:
    """Distância em metros entre dois pontos (fórmula de Haversine)."""
    raio = 6_371_000
    f1, f2 = math.radians(lat1), math.radians(lat2)
    df = f2 - f1
    dl = math.radians(lon2 - lon1)
    a = math.sin(df / 2) ** 2 + math.cos(f1) * math.cos(f2) * math.sin(dl / 2) ** 2
    return round(2 * raio * math.asin(math.sqrt(a)))


def montar_geo_ip(latitude: float, longitude: float) -> dict:
    """Localização aproximada pelo IP: sem precisão de GPS, marcada como 'ip'."""
    return {
        "latitude": latitude,
        "longitude": longitude,
        "precisao_m": None,
        "distancia_loja_m": distancia_m(latitude, longitude, settings.loja_latitude, settings.loja_longitude),
        "geo_status": "ip",
    }


def montar_geo(latitude, longitude, precisao_m, geo_status) -> dict:
    """Campos de localização prontos para gravar. Só registra, nunca bloqueia."""
    if geo_status == "ok" and latitude is not None and longitude is not None:
        return {
            "latitude": latitude,
            "longitude": longitude,
            "precisao_m": precisao_m,
            "distancia_loja_m": distancia_m(
                latitude, longitude, settings.loja_latitude, settings.loja_longitude
            ),
            "geo_status": "ok",
        }
    status = "negada" if geo_status == "negada" else "indisponivel"
    return {
        "latitude": None,
        "longitude": None,
        "precisao_m": None,
        "distancia_loja_m": None,
        "geo_status": status,
    }
