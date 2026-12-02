
from getpass import getpass

from werkzeug.security import generate_password_hash

from conexion import obtener_conexion


def crear_propietario():

    print("\n===== REGISTRO DEL ADMINISTRADOR INICIAL =====\n")

    nombre = input("Nombre completo: ").strip()

    tipo_documento = input(
        "Tipo de documento [CC]: "
    ).strip().upper() or "CC"

    documento = input("Número de documento: ").strip()

    correo = input("Correo electrónico: ").strip().lower()

    if not nombre or not documento or not correo:
        print("\nTodos los campos son obligatorios.")
        return

    if len(correo) > 100:
        print("\nEl correo supera la longitud permitida para el usuario.")
        return

    contrasena = getpass("Contraseña: ")
    confirmar = getpass("Confirma la contraseña: ")
    

    if contrasena != confirmar:
        print("\nLas contraseñas no coinciden.")
        return

    if len(contrasena) < 8:
        print("\nLa contraseña debe tener al menos 8 caracteres.")
        return

    password_hash = generate_password_hash(contrasena)

    conexion = None
    cursor = None

    try:

        conexion = obtener_conexion()
        cursor = conexion.cursor()

        # Comprobamos que todavía no exista un propietario.
        cursor.execute("""
            SELECT COUNT(*)
            FROM Propietarios
        """)

        cantidad_propietarios = cursor.fetchone()[0]

        if cantidad_propietarios > 0:
            print(
                "\nYa existe un propietario registrado. "
                "No se creará otro administrador inicial."
            )
            return

        # Comprobamos que el nombre de usuario esté disponible.
        cursor.execute("""
            SELECT COUNT(*)
            FROM Usuarios
            WHERE nombre_usuario = ?
        """, (correo,))

        usuario_existente = cursor.fetchone()[0]

        if usuario_existente > 0:
            print("\nEste correo ya está registrado como usuario.")
            return

        # Insertamos el propietario.
        cursor.execute("""
            INSERT INTO Propietarios (
                nombre,
                tipo_documento,
                documento,
                correo
            )
            OUTPUT INSERTED.id_propietario
            VALUES (?, ?, ?, ?)
        """, (
            nombre,
            tipo_documento,
            documento,
            correo
        ))

        id_propietario = cursor.fetchone()[0]

        print(f"ID del propietario creado: {id_propietario}")

        # Creamos su cuenta de acceso.
        cursor.execute("""
            INSERT INTO Usuarios (
                nombre_usuario,
                password_hash,
                id_propietario
            )
            VALUES (?, ?, ?)
        """, (
            documento,
            password_hash,
            id_propietario
        ))

        conexion.commit()

        print("\n¡Administrador creado correctamente!")
        print(f"Usuario de acceso: {documento}")

    except Exception as error:

        if conexion:
            conexion.rollback()

        print("\nNo fue posible crear el administrador.")
        print(f"Detalle del error: {error}")

    finally:

        if cursor:
            cursor.close()

        if conexion:
            conexion.close()


if __name__ == "__main__":
    crear_propietario()
