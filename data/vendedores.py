from conexion import obtener_conexion
from data.usuarios import crear_usuario


def consultar_vendedores():
    conexion = obtener_conexion()
    try:
        cursor = conexion.cursor()
        cursor.execute("""
            SELECT id_vendedor, nombre, tipo_documento, documento,
                   correo, telefono, fecha_ingreso, estado
            FROM Vendedores
            ORDER BY nombre
        """)
        columnas = [columna[0] for columna in cursor.description]
        return [dict(zip(columnas, fila)) for fila in cursor.fetchall()]
    finally:
        conexion.close()


def consultar_vendedor(id_vendedor):
    conexion = obtener_conexion()
    try:
        cursor = conexion.cursor()
        cursor.execute("""
            SELECT id_vendedor, nombre, tipo_documento, documento,
                   correo, telefono, fecha_ingreso, estado
            FROM Vendedores
            WHERE id_vendedor = ?
        """, (id_vendedor,))
        fila = cursor.fetchone()
        if fila is None:
            return None
        columnas = [columna[0] for columna in cursor.description]
        return dict(zip(columnas, fila))
    finally:
        conexion.close()


def registrar_vendedor(nombre, tipo_documento, documento, correo,
                        telefono, contrasena):
    nombre = nombre.strip()
    tipo_documento = tipo_documento.strip().upper()
    documento = str(documento).strip()
    correo = correo.strip().lower()
    telefono = telefono.strip() if telefono else None

    if not all((nombre, tipo_documento, documento, correo, contrasena)):
        raise ValueError('Completa todos los campos obligatorios.')
    if len(nombre) > 60 or len(tipo_documento) > 3 or len(documento) > 20:
        raise ValueError('Uno de los campos supera la longitud permitida.')
    if len(correo) > 60 or (telefono and len(telefono) > 15):
        raise ValueError('El correo o teléfono supera la longitud permitida.')

    conexion = obtener_conexion()
    cursor = None
    try:
        cursor = conexion.cursor()
        cursor.execute("""
            INSERT INTO Vendedores (
                nombre, tipo_documento, documento, correo, telefono,
                fecha_ingreso
            )
            OUTPUT INSERTED.id_vendedor
            VALUES (?, ?, ?, ?, ?, CAST(GETDATE() AS DATE))
        """, (nombre, tipo_documento, documento, correo, telefono))
        id_vendedor = cursor.fetchone()[0]

        crear_usuario(
            cursor, documento, contrasena, 'id_vendedor', id_vendedor
        )
        conexion.commit()
        return id_vendedor
    except Exception:
        conexion.rollback()
        raise
    finally:
        if cursor:
            cursor.close()
        conexion.close()


def actualizar_vendedor(id_vendedor, nombre, tipo_documento, documento,
                        correo, telefono):
    nombre = nombre.strip()
    tipo_documento = tipo_documento.strip().upper()
    documento = str(documento).strip()
    correo = correo.strip().lower()
    telefono = telefono.strip() if telefono else None

    if not all((nombre, tipo_documento, documento, correo)):
        raise ValueError('Nombre, documento y correo son obligatorios.')

    conexion = obtener_conexion()
    cursor = None
    try:
        cursor = conexion.cursor()
        cursor.execute("""
            UPDATE Vendedores
            SET nombre = ?, tipo_documento = ?, documento = ?,
                correo = ?, telefono = ?
            WHERE id_vendedor = ?
        """, (nombre, tipo_documento, documento, correo, telefono, id_vendedor))
        if cursor.rowcount == 0:
            conexion.rollback()
            return False

        cursor.execute("""
            UPDATE Usuarios
            SET nombre_usuario = ?
            WHERE id_vendedor = ?
        """, (documento, id_vendedor))
        if cursor.rowcount == 0:
            raise ValueError('El vendedor no tiene una cuenta de usuario asociada.')

        conexion.commit()
        return True
    except Exception:
        conexion.rollback()
        raise
    finally:
        if cursor:
            cursor.close()
        conexion.close()


def cambiar_estado_vendedor(id_vendedor, estado):
    conexion = obtener_conexion()
    try:
        cursor = conexion.cursor()
        cursor.execute("""
            UPDATE Vendedores
            SET estado = ?
            WHERE id_vendedor = ?
        """, (1 if estado else 0, id_vendedor))
        actualizado = cursor.rowcount > 0
        conexion.commit()
        return actualizado
    except Exception:
        conexion.rollback()
        raise
    finally:
        conexion.close()
