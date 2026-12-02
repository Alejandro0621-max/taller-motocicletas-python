
from flask import (Blueprint, render_template, request, redirect, url_for, session, flash, current_app)
from werkzeug.security import check_password_hash
from data.usuarios import obtener_usuario_login


usuarios_bp = Blueprint('usuarios', __name__)


@usuarios_bp.route('/login', methods=['GET', 'POST'])
def login():

    if session.get('id_usuario'):
        return redirect(url_for('index'))

    if request.method == 'POST':

        nombre_usuario = request.form.get(
            'nombre_usuario', ''
        ).strip()

        contrasena = request.form.get('contrasena', '')

        perfil = request.form.get('perfil', '').strip().lower()

        try:

            usuario = obtener_usuario_login(
                nombre_usuario,
                perfil
            )

            if (
                usuario is None
                or not usuario['estado']
                or not check_password_hash(
                    usuario['password_hash'],
                    contrasena
                )
            ):

                flash(
                    'Usuario, contraseña o perfil incorrectos.',
                    'error'
                )

                return render_template(
                    'login.html',
                    perfil_seleccionado=perfil
                )

            # Se crea la sesión del usuario.
            session.clear()

            session.permanent = True

            session['id_usuario'] = usuario['id_usuario']
            session['nombre_usuario'] = usuario['nombre_usuario']
            session['perfil'] = usuario['perfil']
            session['id_perfil'] = usuario['id_perfil']

            return redirect(url_for('index'))

        except Exception:

            current_app.logger.exception(
                'Error al iniciar sesión'
            )

            flash(
                'No fue posible iniciar sesión. Intenta nuevamente.',
                'error'
            )

    return render_template('login.html')


@usuarios_bp.route('/logout')
def logout():

    session.clear()

    return redirect(url_for('usuarios.login'))
