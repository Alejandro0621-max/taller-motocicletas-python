
from conexion import obtener_conexion

# Funcion para consultar repuestos
def consultar_repuestos():
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT codigo, nombre, stock, minimo, valor
            FROM Repuestos
            ORDER BY nombre
        """)

        columnas = [columna[0] for columna in cursor.description]

        repuestos = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        cursor.close()

        return repuestos

    finally:
        conexion.close()

# Funcion para consultar categorías
def consultar_categorias():
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT id_categoria, nombre
            FROM Categorias
            ORDER BY nombre
        """)

        columnas = [columna[0] for columna in cursor.description]

        categorias = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        return categorias

    finally:
        conexion.close()


# Funcion para consultar repuestos por codigo
def consulta_repuesto_codigo(codigo):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT codigo, nombre, stock
            FROM Repuestos
            WHERE codigo = ?
        """, (codigo,))

        fila = cursor.fetchone()

        if fila is None:
            return None

        return {
            "codigo": fila.codigo,
            "nombre": fila.nombre,
            "stock": fila.stock
        }

    finally:
        conexion.close()


# Funcion para ingresar nuevos productos
def registrar_repuesto(codigo, nombre, id_categoria, valor, stock, minimo, descripcion):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO Repuestos
            (codigo, nombre, id_categoria, valor, stock, minimo, descripcion)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (codigo, nombre, id_categoria, valor, stock, minimo, descripcion))

        conexion.commit()

    finally:
        conexion.close()

# Funcion para actualizar el stock de un producto
def actualizar_stock(codigo, cantidad):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            UPDATE Repuestos
            SET stock = stock + ?
            WHERE codigo = ?
        """, (cantidad, codigo))

        actualizado = cursor.rowcount > 0

        if actualizado:
            conexion.commit()

        return actualizado

    finally:
        conexion.close()