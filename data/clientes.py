from conexion import obtener_conexion


# Funcion para consultar clientes
def consultar_clientes():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT id_cliente, nombre, tipo_documento,
                   documento, correo, telefono
            FROM Clientes
            ORDER BY nombre
        """)

        columnas = [columna[0] for columna in cursor.description]

        clientes = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        cursor.close()

        return clientes

    finally:
        conexion.close()

# Funcion para contar clientes registrados
def contar_clientes():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT COUNT(*)
            FROM Clientes
        """)

        total = cursor.fetchone()[0]

        return total

    finally:
        conexion.close()

# Funcion para registrar nuevos clientes
def registrar_cliente(nombre, tipo_documento, documento, correo, telefono):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO Clientes
            (nombre, tipo_documento, documento, correo, telefono)

            OUTPUT INSERTED.id_cliente

            VALUES (?, ?, ?, ?, ?)
        """, (nombre, tipo_documento, documento, correo, telefono))

        id_cliente = cursor.fetchone()[0]

        conexion.commit()

        return id_cliente

    finally:
        conexion.close()


#Funcion para actualizar cliente
def actualizar_cliente(id_cliente, correo, telefono):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            UPDATE Clientes
            SET correo = ?, telefono = ?
            WHERE id_cliente = ?
        """, (correo, telefono, id_cliente))

        # Comprobar si se encontró y actualizó el cliente
        if cursor.rowcount == 0:
            return False

        conexion.commit()
        return True

    finally:
        conexion.close()


# Consultar cliente por tipo y número de documento
def consultar_cliente_documento(tipo_documento, documento):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                id_cliente,
                nombre,
                tipo_documento,
                documento,
                correo,
                telefono
            FROM Clientes
            WHERE tipo_documento = ?
            AND documento = ?
        """, (tipo_documento, documento))

        fila = cursor.fetchone()

        if fila is None:
            return None

        columnas = [columna[0] for columna in cursor.description]

        cliente = dict(zip(columnas, fila))

        return cliente

    finally:
        conexion.close()
