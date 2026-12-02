from werkzeug.security import generate_password_hash
from conexion import obtener_conexion


def obtener_usuario_login(nombre_usuario, perfil_seleccionado):
    perfiles = {
        'propietario': ('id_propietario', 'Propietarios', 'P', 'id_propietario'),
        'cliente': ('id_cliente', 'Clientes', 'C', 'id_cliente'),
        'vendedor': ('id_vendedor', 'Vendedores', 'V', 'id_vendedor'),
        'mecanico': ('id_mecanico', 'Mecanicos', 'M', 'id_mecanico')
    }

    if perfil_seleccionado not in perfiles:
        return None

    llave_usuario, tabla, alias, llave_perfil = perfiles[perfil_seleccionado]
    conexion = obtener_conexion()
    cursor = None
    try:
        cursor = conexion.cursor()
        consulta = f"""
            SELECT U.id_usuario, U.nombre_usuario, U.password_hash,
                   ? AS perfil, U.{llave_usuario} AS id_perfil,
                   {alias}.estado AS estado
            FROM Usuarios U
            INNER JOIN {tabla} {alias}
                ON U.{llave_usuario} = {alias}.{llave_perfil}
            WHERE U.nombre_usuario = ?
              AND U.{llave_usuario} IS NOT NULL
        """
        cursor.execute(consulta, (perfil_seleccionado, nombre_usuario))
        fila = cursor.fetchone()
        if fila is None:
            return None
        columnas = [columna[0] for columna in cursor.description]
        return dict(zip(columnas, fila))
    finally:
        if cursor:
            cursor.close()
        conexion.close()


_COLUMNAS_PERFIL = {
    'id_vendedor',
    'id_mecanico',
    'id_cliente',
    'id_propietario'
}


def crear_usuario(cursor, nombre_usuario, contrasena, columna_perfil, id_perfil):
    """Crea la cuenta asociada a un perfil usando el cursor de su transacción."""
    if columna_perfil not in _COLUMNAS_PERFIL:
        raise ValueError('La relación de perfil no es válida.')

    nombre_usuario = str(nombre_usuario).strip()
    contrasena = str(contrasena)

    if not nombre_usuario or not contrasena:
        raise ValueError('El usuario y la contraseña son obligatorios.')

    if len(contrasena) < 8:
        raise ValueError('La contraseña debe tener al menos 8 caracteres.')

    password_hash = generate_password_hash(contrasena)

    consulta = f"""
        INSERT INTO Usuarios (
            nombre_usuario,
            password_hash,
            {columna_perfil}
        )
        VALUES (?, ?, ?)
    """

    cursor.execute(
        consulta,
        (nombre_usuario, password_hash, id_perfil)
    )

    return True
