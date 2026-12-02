from conexion import obtener_conexion
from werkzeug.security import generate_password_hash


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
        

# Funcion para registrar nuevos clientes y crear su usuario
def registrar_cliente(nombre, tipo_documento, documento, correo, telefono):

    # Normalizar los datos
    nombre = nombre.strip().capitalize()
    tipo_documento = tipo_documento.strip().upper()
    documento = str(documento).strip()
    correo = correo.strip().lower()

    # Validar los datos necesarios
    if not all([nombre, tipo_documento, documento, correo]):
        raise ValueError(
            "Nombre, tipo de documento, documento y correo son obligatorios."
        )

    # La contraseña inicial será el número de documento.
    password_hash = generate_password_hash(documento)

    conexion = obtener_conexion()
    cursor = None

    try:
        cursor = conexion.cursor()

        # Registrar el cliente y obtener su identificador.
        cursor.execute("""
            INSERT INTO Clientes
            (
                nombre,
                tipo_documento,
                documento,
                correo,
                telefono
            )
            OUTPUT INSERTED.id_cliente
            VALUES (?, ?, ?, ?, ?)
        """, (
            nombre,
            tipo_documento,
            documento,
            correo,
            telefono
        ))

        id_cliente = cursor.fetchone()[0]

        # Crear automáticamente su usuario.
        cursor.execute("""
            INSERT INTO Usuarios
            (
                nombre_usuario,
                password_hash,
                id_cliente
            )
            VALUES (?, ?, ?)
        """, (
            correo,
            password_hash,
            id_cliente
        ))

        # Confirmar ambas operaciones.
        conexion.commit()

        return id_cliente

    except Exception:
        # Si falla cualquiera de las dos inserciones, se revierte toda la transacción.
        conexion.rollback()
        raise

    finally:
        if cursor:
            cursor.close()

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
