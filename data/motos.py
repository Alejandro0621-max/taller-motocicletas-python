
from conexion import obtener_conexion


# Funcion para contar motocicletas registradas
def contar_motos():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT COUNT(*)
            FROM Motos
        """)

        total = cursor.fetchone()[0]

        return total

    finally:
        conexion.close()


# Funcion para registrar nuevas motocicletas
def registrar_moto(marca, modelo, anio, placa, chasis, color, cilindraje, propietario_id):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        # Convertir campos opcionales vacios en NULL
        modelo = modelo or None
        chasis = chasis or None
        color = color or None
        propietario_id = propietario_id or None

        cursor.execute("""
            INSERT INTO Motos
            (marca, modelo, anio, placa, chasis,
             color, cilindraje, propietario_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            marca, modelo, anio, placa, chasis,
            color, cilindraje, propietario_id
        ))

        conexion.commit()

        return True

    finally:
        conexion.close()

# Funcion para consultar motocicletas registradas
def consultar_motos():

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
           SELECT
                m.id_moto,
                m.placa,
                m.marca,
                m.modelo,
                m.anio,
                m.cilindraje,
                m.chasis,
                m.color,
                m.propietario_id,
                c.nombre AS propietario
            FROM Motos m
            LEFT JOIN Clientes c
                ON m.propietario_id = c.id_cliente
            ORDER BY m.placa
        """)

        columnas = [columna[0] for columna in cursor.description]

        motos = [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

        return motos

    finally:
        conexion.close()


# Funcion para actualizar motocicletas
def actualizar_moto(placa_original, modelo, cilindraje,
                    chasis, color, propietario_id):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        # Convertir campos opcionales vacios en NULL
        modelo = modelo or None
        chasis = chasis or None
        color = color or None
        propietario_id = propietario_id or None

        cursor.execute("""
            UPDATE Motos
            SET
                modelo = ?,
                cilindraje = ?,
                chasis = ?,
                color = ?,
                propietario_id = ?
            WHERE placa = ?
        """, (
            modelo,
            cilindraje,
            chasis,
            color,
            propietario_id,
            placa_original
        ))

        conexion.commit()

        return cursor.rowcount > 0

    finally:
        conexion.close()

# Consultar motocicleta por placa
def consultar_moto_placa(placa):

    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()

        cursor.execute("""
            SELECT
                m.id_moto,
                m.placa,
                m.marca,
                m.modelo,
                m.anio,
                m.cilindraje,
                m.chasis,
                m.color,
                m.propietario_id,
                c.nombre AS propietario
            FROM Motos m
            LEFT JOIN Clientes c
                ON m.propietario_id = c.id_cliente
            WHERE m.placa = ?
        """, (placa,))

        fila = cursor.fetchone()

        if fila is None:
            return None

        columnas = [columna[0] for columna in cursor.description]

        return dict(zip(columnas, fila))

    finally:
        conexion.close()


#consultar motos por propietario
def consultar_motos_propietario(id_cliente):
    conexion = obtener_conexion()

    try:
        cursor = conexion.cursor()
        cursor.execute("""
            SELECT
                id_moto,
                placa,
                marca,
                modelo,
                anio,
                cilindraje,
                chasis,
                color,
                propietario_id
            FROM Motos
            WHERE propietario_id = ?
            ORDER BY placa
        """, (id_cliente,))

        columnas = [columna[0] for columna in cursor.description]

        return [
            dict(zip(columnas, fila))
            for fila in cursor.fetchall()
        ]

    finally:
        conexion.close()