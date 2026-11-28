# Sistema de gestión y facturación para taller de motocicletas

Aplicación web desarrollada para administrar las operaciones de un taller de motocicletas, incluyendo clientes, motocicletas, inventario, órdenes de servicio y facturación.

**Estado:** En desarrollo – Versión preliminar 0.1.0.

## Tecnologías utilizadas

- Python
- Flask
- HTML5
- CSS3
- JavaScript
- Microsoft SQL Server
- pyodbc
- Jinja2

## Estructura del proyecto

```text
taller_motos/
├── database/       # Scripts SQL
├── data/           # Acceso y consultas a datos
├── routes/         # Rutas de Flask
├── static/
│   ├── css/        # Estilos
│   └── js/         # JavaScript
├── templates/      # Plantillas HTML
├── app.py
├── conexion.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Requisitos

- Python 3.14 o compatible con las dependencias.
- Microsoft SQL Server.
- Microsoft ODBC Driver 17 for SQL Server.
- Git.

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/Alejandro0621-max/taller-motocicletas-python.git
```

### 2. Ingresar al proyecto

```bash
cd taller-motocicletas-python
```

### 3. Crear entorno virtual

```bash
python -m venv env
```

### 4. Activar el entorno virtual

En Windows:

```powershell
env\Scripts\activate
```

### 5. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 6. Configurar la base de datos

En SQL Server, ejecutar los scripts en el siguiente orden:

1. `database/base_taller.sql`
2. `database/primer_insert.sql`
3. `database/Disparadores_inventario.sql`

Configurar en `conexion.py` el nombre del servidor SQL Server correspondiente al equipo.

### 7. Ejecutar la aplicación

```bash
python app.py
```

Abrir en el navegador:

http://127.0.0.1:5000

## Estado del desarrollo

El proyecto se encuentra en etapa de desarrollo. Su arquitectura separa las rutas, el acceso a datos y la presentación, permitiendo incorporar nuevas funcionalidades progresivamente.

## Autor

Proyecto de aprendizaje y aplicación práctica de desarrollo web con Python y bases de datos.
Alejandro Ramirez
