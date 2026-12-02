CREATE DATABASE tallerMotos;
GO

USE tallerMotos;
GO


CREATE TABLE Clientes (
    id_cliente INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
    documento VARCHAR(20) NOT NULL,
    correo VARCHAR(60) UNIQUE NOT NULL
        CHECK (correo LIKE '%@%.%'),
    telefono VARCHAR(15),
    estado BIT NOT NULL DEFAULT(1),

    CONSTRAINT UQ_Cliente_Documento
        UNIQUE (tipo_documento, documento)
);


CREATE TABLE Mecanicos (
    id_mecanico INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
    documento VARCHAR(20) NOT NULL,
    correo VARCHAR(60) UNIQUE NOT NULL
        CHECK (correo LIKE '%@%.%'),
    telefono VARCHAR(15),
    fecha_ingreso DATE NOT NULL,
    estado BIT NOT NULL DEFAULT(1),

    CONSTRAINT UQ_Mecanico_Documento
        UNIQUE (tipo_documento, documento)
);

CREATE TABLE Vendedores (
    id_vendedor INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
    documento VARCHAR(20) NOT NULL,
    correo VARCHAR(60) UNIQUE NOT NULL
        CHECK (correo LIKE '%@%.%'),
    telefono VARCHAR(15),
    fecha_ingreso DATE NOT NULL,
    estado BIT NOT NULL DEFAULT(1),

    CONSTRAINT UQ_Vendedor_Documento
        UNIQUE (tipo_documento, documento)
);

CREATE TABLE Propietarios (
    id_propietario INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL,
    tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
    documento VARCHAR(20) NOT NULL,
    correo VARCHAR(60) UNIQUE NOT NULL
        CHECK (correo LIKE '%@%.%'),
    estado BIT NOT NULL DEFAULT(1),

    CONSTRAINT UQ_Propietario_Documento
        UNIQUE (tipo_documento, documento)
);

CREATE TABLE Servicios (
    id_servicio INT IDENTITY(1,1) PRIMARY KEY,
    codigo NVARCHAR(13) NOT NULL UNIQUE,
    nombre VARCHAR(60) NOT NULL UNIQUE,
    valor DECIMAL(12,2) NOT NULL CHECK (valor >= 0),
    descripcion VARCHAR(250)
);

CREATE TABLE Categorias (
    id_categoria INT IDENTITY(1,1) PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE Repuestos (
    id_repuesto INT IDENTITY(1,1) PRIMARY KEY,
    codigo NVARCHAR(13) NOT NULL UNIQUE,
    nombre VARCHAR(60) NOT NULL,
    stock INT NOT NULL DEFAULT(0)
        CHECK (stock >= 0),
    valor DECIMAL(12,2) NOT NULL
        CHECK (valor >= 0),
    minimo INT NOT NULL DEFAULT(1)
        CHECK (minimo > 0),
    descripcion VARCHAR(150),
    id_categoria INT NOT NULL,

    CONSTRAINT FK_Repuestos_Categorias
        FOREIGN KEY (id_categoria)
        REFERENCES Categorias(id_categoria)
);

CREATE TABLE Motos (
    id_moto INT IDENTITY(1,1) PRIMARY KEY,
    marca VARCHAR(60) NOT NULL,
    modelo VARCHAR(40),
    anio SMALLINT NOT NULL
        CHECK (anio BETWEEN 1900 AND 2100),
    placa VARCHAR(10) UNIQUE NOT NULL,
    chasis VARCHAR(20) UNIQUE,
    color VARCHAR(20),
    cilindraje INT,
    propietario_id INT,

    CONSTRAINT FK_Motos_Clientes
        FOREIGN KEY (propietario_id)
        REFERENCES Clientes(id_cliente)
);

CREATE TABLE Orden_servicio (
    id_ordenservicio INT IDENTITY(1,1) PRIMARY KEY,
    id_moto INT NOT NULL,
    fecha_ingreso DATETIME NOT NULL DEFAULT GETDATE(),
    fecha_salida DATETIME,
    tipo VARCHAR(20) NOT NULL,
    estado VARCHAR(40) NOT NULL,
    observaciones VARCHAR(MAX),

    CONSTRAINT FK_Orden_Servicio_Motos
        FOREIGN KEY (id_moto)
        REFERENCES Motos(id_moto),

    CONSTRAINT CHK_Orden_servicio_fecha_salida
        CHECK (
            fecha_salida IS NULL
            OR fecha_salida >= fecha_ingreso
        )
);

CREATE TABLE Detalle_servicio (
    id_detalleservicio INT IDENTITY(1,1) PRIMARY KEY,
    id_ordenservicio INT NOT NULL,
    id_servicio INT NOT NULL,
    id_mecanico INT NOT NULL,
    valor DECIMAL(12,2) NOT NULL
        CHECK (valor >= 0),

    CONSTRAINT FK_DetalleServicio_Orden
        FOREIGN KEY (id_ordenservicio)
        REFERENCES Orden_servicio(id_ordenservicio),

    CONSTRAINT FK_DetalleServicio_Servicios
        FOREIGN KEY (id_servicio)
        REFERENCES Servicios(id_servicio),

    CONSTRAINT FK_DetalleServicio_Mecanicos
        FOREIGN KEY (id_mecanico)
        REFERENCES Mecanicos(id_mecanico)
);

CREATE TABLE Ventas (
    id_venta INT IDENTITY(1,1) PRIMARY KEY,
    factura VARCHAR(10) UNIQUE,
    id_cliente INT NOT NULL,
    id_ordenservicio INT UNIQUE,
    id_vendedor INT NOT NULL,
    estado VARCHAR(50) NOT NULL,
    pago VARCHAR(40) NOT NULL DEFAULT('No aplica pago'),
    fecha DATETIME DEFAULT GETDATE(),
    total DECIMAL(12,2) NOT NULL
        CHECK (total >= 0),
    observaciones VARCHAR(MAX),

    CONSTRAINT FK_Ventas_Clientes
        FOREIGN KEY (id_cliente)
        REFERENCES Clientes(id_cliente),

    CONSTRAINT FK_Ventas_OrdenServicio
        FOREIGN KEY (id_ordenservicio)
        REFERENCES Orden_servicio(id_ordenservicio),

    CONSTRAINT FK_Ventas_Vendedores
        FOREIGN KEY (id_vendedor)
        REFERENCES Vendedores(id_vendedor)
);

CREATE TABLE Detalle_venta (
    id_detalleventa INT IDENTITY(1,1) PRIMARY KEY,
    id_venta INT NOT NULL,
    id_repuesto INT NOT NULL,
    cantidad INT NOT NULL DEFAULT(1)
        CHECK (cantidad > 0),
    valor DECIMAL(12,2) NOT NULL
        CHECK (valor >= 0),

    CONSTRAINT FK_DetalleVenta_Ventas
        FOREIGN KEY (id_venta)
        REFERENCES Ventas(id_venta),

    CONSTRAINT FK_DetalleVenta_Repuestos
        FOREIGN KEY (id_repuesto)
        REFERENCES Repuestos(id_repuesto)
);

CREATE TABLE Usuarios (
    id_usuario INT IDENTITY(1,1) PRIMARY KEY,

    nombre_usuario VARCHAR(100) NOT NULL,

    password_hash VARCHAR(255) NOT NULL,

    id_cliente INT NULL,
    id_vendedor INT NULL,
    id_mecanico INT NULL,
    id_propietario INT NULL,

    CONSTRAINT UQ_Usuarios_NombreUsuario
        UNIQUE (nombre_usuario),

    CONSTRAINT FK_Usuarios_Clientes
        FOREIGN KEY (id_cliente)
        REFERENCES Clientes(id_cliente),

    CONSTRAINT FK_Usuarios_Vendedores
        FOREIGN KEY (id_vendedor)
        REFERENCES Vendedores(id_vendedor),

    CONSTRAINT FK_Usuarios_Mecanicos
        FOREIGN KEY (id_mecanico)
        REFERENCES Mecanicos(id_mecanico),

    CONSTRAINT FK_Usuarios_Propietarios
        FOREIGN KEY (id_propietario)
        REFERENCES Propietarios(id_propietario),

    -- Garantizar que exista exactamente un perfil.

    CONSTRAINT CK_Usuarios_UnSoloPerfil
        CHECK (
            (
                CASE WHEN id_cliente IS NOT NULL
                    THEN 1 ELSE 0 END
                +
                CASE WHEN id_vendedor IS NOT NULL
                    THEN 1 ELSE 0 END
                +
                CASE WHEN id_mecanico IS NOT NULL
                    THEN 1 ELSE 0 END
                +
                CASE WHEN id_propietario IS NOT NULL
                    THEN 1 ELSE 0 END
            ) = 1
        )
);



-- INDICES UNICOS PARA LOS PERFILES

-- Un cliente solamente puede tener un usuario.

CREATE UNIQUE INDEX UX_Usuarios_Cliente
ON Usuarios(id_cliente)
WHERE id_cliente IS NOT NULL;
GO

-- Un vendedor solamente puede tener un usuario.

CREATE UNIQUE INDEX UX_Usuarios_Vendedor
ON Usuarios(id_vendedor)
WHERE id_vendedor IS NOT NULL;
GO

-- Un mecánico solamente puede tener un usuario.

CREATE UNIQUE INDEX UX_Usuarios_Mecanico
ON Usuarios(id_mecanico)
WHERE id_mecanico IS NOT NULL;
GO

-- Un propietario solamente puede tener un usuario.

CREATE UNIQUE INDEX UX_Usuarios_Propietario
ON Usuarios(id_propietario)
WHERE id_propietario IS NOT NULL;
GO

