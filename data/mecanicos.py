from conexion import obtener_conexion


# Consultar mecánicos activos
def consultar_mecanicos_activos():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT id_mecanico, nombre
            FROM Mecanicos
            WHERE estado = 1
            ORDER BY nombre
        """)

        columnas = [columna[0] for columna in cursor.description]

        mecanicos = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        return mecanicos

    finally:
        conexion.close()