Create database tallerMotos
GO
use tallerMotos
GO
CREATE TABLE Clientes (
id_cliente INT IDENTITY PRIMARY KEY,
nombre VARCHAR(60) NOT NULL,
tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
documento VARCHAR(20) NOT NULL,
correo VARCHAR(60) UNIQUE CHECK (correo LIKE '%@%.%'),
telefono VARCHAR(15),
CONSTRAINT UQ_Cliente_Documento UNIQUE (tipo_documento, documento)
)

CREATE TABLE Mecanicos(
id_mecanico INT IDENTITY PRIMARY KEY,
nombre VARCHAR(60) NOT NULL,
tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
documento VARCHAR(20) NOT NULL,
fecha_ingreso DATE NOT NULL,
estado BIT NOT NULL DEFAULT(1), --1. Activo   0. Inactivo
CONSTRAINT UQ_Mecanico_Documento UNIQUE (tipo_documento, documento)
)

CREATE TABLE Servicios(
id_servicio INT IDENTITY PRIMARY KEY,
nombre VARCHAR(60) NOT NULL UNIQUE,
valor DECIMAL(12, 2) NOT NULL CHECK (valor >= 0)
)

CREATE TABLE Vendedores (
id_vendedor INT IDENTITY PRIMARY KEY,
nombre VARCHAR(60) NOT NULL,
tipo_documento VARCHAR(3) NOT NULL DEFAULT('CC'),
documento VARCHAR(20) NOT NULL,
fecha_ingreso DATE NOT NULL,
estado BIT NOT NULL DEFAULT(1),--1. Activo   0. Inactivo
CONSTRAINT UQ_Vendedor_Documento UNIQUE (tipo_documento, documento)
)

CREATE TABLE categorias (
id_categoria INT IDENTITY PRIMARY KEY,
nombre VARCHAR(60) NOT NULL UNIQUE
)

CREATE TABLE Repuestos (
id_repuesto INT IDENTITY PRIMARY KEY,
codigo NVARCHAR(13) NOT NULL UNIQUE,
nombre VARCHAR(60) NOT NULL,
stock INT NOT NULL DEFAULT(0) CHECK (stock >= 0),--No permite valores inferiores a 0
valor DECIMAL(12, 2) NOT NULL CHECK (valor >= 0),
minimo INT NOT NULL DEFAULT(1) CHECK (minimo > 0),--El stock minimo es de 1 unidad
descripcion VARCHAR(150),
id_categoria INT NOT NULL FOREIGN KEY REFERENCES Categorias(id_categoria)
)

CREATE TABLE Motos(
id_moto INT IDENTITY PRIMARY KEY,
marca VARCHAR(60) NOT NULL,
modelo VARCHAR(40),
anio SMALLINT NOT NULL CHECK (anio BETWEEN 1900 AND 2100),
placa VARCHAR(10) UNIQUE NOT NULL,
chasis VARCHAR(20) UNIQUE,--Permite valores nulos por practicidad al ingreso
color VARCHAR(20),
propietario_id INT FOREIGN KEY REFERENCES Clientes(id_cliente)
)

CREATE TABLE Orden_servicio (
id_ordenservicio INT IDENTITY PRIMARY KEY,
id_moto INT NOT NULL FOREIGN KEY REFERENCES Motos(id_moto),
fecha_ingreso DATETIME NOT NULL DEFAULT GETDATE(),
fecha_salida DATETIME,
tipo VARCHAR(20) NOT NULL, --Garantia, Comun, Promo
estado VARCHAR(40) NOT NULL,--Ingresada, En revision, Pausa, Finalizada, Entregada
observaciones VARCHAR(MAX),
CONSTRAINT CHK_Orden_servicio_fecha_salida CHECK (fecha_salida IS NULL OR fecha_salida >= fecha_ingreso)
)

CREATE TABLE Detalle_servicio(
id_detalleservicio INT IDENTITY PRIMARY KEY,
id_ordenservicio INT NOT NULL FOREIGN KEY REFERENCES Orden_servicio(id_ordenservicio),
id_servicio INT NOT NULL FOREIGN KEY REFERENCES Servicios(id_servicio),
id_mecanico INT NOT NULL FOREIGN KEY REFERENCES Mecanicos(id_mecanico),
valor DECIMAL(12, 2) NOT NULL CHECK (valor >= 0)
)

CREATE TABLE Ventas (
id_venta INT IDENTITY PRIMARY KEY,
factura  VARCHAR(10) UNIQUE, --Solo existe desde el momento en que pasa de ser prefactura a factura.
id_cliente INT NOT NULL FOREIGN KEY REFERENCES Clientes(id_cliente),--Se puede dejar como cliente generico si no se tiene informacion
id_ordenservicio INT UNIQUE FOREIGN KEY REFERENCES Orden_servicio(id_ordenservicio),
id_vendedor INT NOT NULL FOREIGN KEY REFERENCES Vendedores(id_vendedor),
estado BIT NOT NULL,-- 0. Prefactura   1. Factura
pago VARCHAR(40) NOT NULL DEFAULT('No aplica pago'),--Pagada, Pendiente Pago, No aplica pago
fecha DATETIME DEFAULT GETDATE(),
total DECIMAL(12, 2) NOT NULL CHECK (total >= 0)
)

CREATE TABLE Detalle_venta (
id_detalleventa INT IDENTITY PRIMARY KEY,
id_venta INT NOT NULL FOREIGN KEY REFERENCES Ventas(id_venta),
id_repuesto INT NOT NULL FOREIGN KEY REFERENCES Repuestos(id_repuesto),
cantidad INT NOT NULL DEFAULT(1) CHECK (cantidad > 0),
valor DECIMAL(12, 2) NOT NULL CHECK (valor >= 0)
)