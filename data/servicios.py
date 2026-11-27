from conexion import obtener_conexion

# Funcion para consultar Servicios
def consultar_servicios():
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT id_servicio, codigo, nombre, valor, descripcion
            FROM Servicios
            ORDER BY nombre
        """)

        columnas = [columna[0] for columna in cursor.description]

        servicios = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        cursor.close()

        return servicios

    finally:
        conexion.close()

#Funcion para consultar si exciste codigo o nombre del servicio
def consultar_servicio_codigo(codigo, nombre):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT codigo, nombre
            FROM Servicios
            WHERE codigo = ? OR nombre = ?
        """, (codigo, nombre))

        servicio = cursor.fetchone()

        cursor.close()

        return servicio

    finally:
        conexion.close()


# REGISTRAR NUEVO SERVICIO
def registrar_servicio(codigo, nombre, valor, descripcion):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO Servicios
            (codigo, nombre, valor, descripcion)
            VALUES (?, ?, ?, ?)
        """, (codigo, nombre, valor, descripcion))

        conexion.commit()

        cursor.close()

    except Exception:
        conexion.rollback()
        raise

    finally:
        conexion.close()