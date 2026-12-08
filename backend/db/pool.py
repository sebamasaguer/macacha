import os

from psycopg_pool import ConnectionPool
from pgvector.psycopg import register_vector

# Cada respuesta del chat retiene una conexión mientras se genera, así que este número
# es también el tope de chats simultáneos por proceso.
_MAX_SIZE_POR_DEFECTO = 20
_MIN_SIZE = 4


def _configurar_conexion(conn):
    register_vector(conn)


def _tamano_maximo() -> int:
    try:
        valor = int(os.environ.get("DB_POOL_MAX_SIZE", ""))
    except ValueError:
        return _MAX_SIZE_POR_DEFECTO
    return valor if valor > 0 else _MAX_SIZE_POR_DEFECTO


def crear_pool(database_url: str) -> ConnectionPool:
    maximo = _tamano_maximo()
    return ConnectionPool(
        database_url,
        min_size=min(_MIN_SIZE, maximo),
        max_size=maximo,
        configure=_configurar_conexion,
        open=True,
    )
