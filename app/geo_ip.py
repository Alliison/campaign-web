"""Localização aproximada pelo IP, com base offline (sem enviar o IP para terceiros)."""

import maxminddb

from app.config import settings

_leitor = None


def localizacao_por_ip(ip: str | None) -> tuple[float, float] | None:
    """Devolve (latitude, longitude) aproximadas da cidade do IP, ou None se não houver."""
    global _leitor
    if not ip or not settings.geoip_db_path:
        return None
    try:
        if _leitor is None:
            _leitor = maxminddb.open_database(settings.geoip_db_path)
        registro = _leitor.get(ip)
    except (OSError, ValueError, maxminddb.InvalidDatabaseError):
        return None
    local = (registro or {}).get("location") or {}
    lat, lon = local.get("latitude"), local.get("longitude")
    if lat is None or lon is None:
        return None
    return float(lat), float(lon)
