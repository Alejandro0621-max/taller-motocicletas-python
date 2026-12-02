from functools import wraps
from flask import session, redirect, url_for, abort, request, jsonify
from conexion import obtener_conexion


_PERFILES = {
    'propietario': ('Propietarios', 'id_propietario'),
    'vendedor': ('Vendedores', 'id_vendedor'),
    'mecanico': ('Mecanicos', 'id_mecanico'),
    'cliente': ('Clientes', 'id_cliente')
}


def _perfil_activo_en_bd():
    perfil = session.get('perfil')
    id_perfil = session.get('id_perfil')
    if perfil not in _PERFILES or not id_perfil:
        return False

    tabla, columna = _PERFILES[perfil]
    conexion = obtener_conexion()
    try:
        cursor = conexion.cursor()
        cursor.execute(
            f"SELECT estado FROM {tabla} WHERE {columna} = ?",
            (id_perfil,)
        )
        fila = cursor.fetchone()
        return bool(fila and fila[0])
    finally:
        conexion.close()


def requiere_perfil(*perfiles_permitidos):
    """Restringe una vista a perfiles autenticados y perfiles activos."""
    def decorador(funcion):
        @wraps(funcion)
        def envoltura(*args, **kwargs):
            if not session.get('id_usuario'):
                if request.is_json or '/api/' in request.path:
                    return jsonify({'error': 'Debes iniciar sesión para acceder.'}), 401
                return redirect(url_for('usuarios.login'))

            if session.get('perfil') not in perfiles_permitidos:
                abort(403)

            try:
                activo = _perfil_activo_en_bd()
            except Exception:
                abort(503)

            if not activo:
                session.clear()
                if request.is_json or '/api/' in request.path:
                    return jsonify({'error': 'La cuenta está inactiva. Inicia sesión nuevamente.'}), 401
                return redirect(url_for('usuarios.login'))

            return funcion(*args, **kwargs)
        return envoltura
    return decorador
