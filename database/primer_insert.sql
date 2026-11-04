USE tallerMotos;
GO

-- =========================================
-- 1. CLIENTES (10 registros)
-- =========================================
INSERT INTO Clientes
(nombre, tipo_documento, documento, correo, telefono)
VALUES
('Carlos Ramirez', 'CC', '100100001', 'carlos.ramirez@example.com', '3001000001'),
('Laura Gomez', 'CC', '100100002', 'laura.gomez@example.com', '3001000002'),
('Andres Torres', 'CC', '100100003', 'andres.torres@example.com', '3001000003'),
('Diana Martinez', 'CC', '100100004', 'diana.martinez@example.com', '3001000004'),
('Jorge Castro', 'CC', '100100005', 'jorge.castro@example.com', '3001000005'),
('Sofia Herrera', 'CC', '100100006', 'sofia.herrera@example.com', '3001000006'),
('Miguel Rojas', 'CC', '100100007', 'miguel.rojas@example.com', '3001000007'),
('Valentina Diaz', 'CC', '100100008', 'valentina.diaz@example.com', '3001000008'),
('Felipe Moreno', 'CC', '100100009', 'felipe.moreno@example.com', '3001000009'),
('Camila Vargas', 'CC', '100100010', 'camila.vargas@example.com', '3001000010');


-- =========================================
-- 2. MECANICOS (10 registros)
-- =========================================
INSERT INTO Mecanicos
(nombre, tipo_documento, documento, fecha_ingreso, estado)
VALUES
('Pedro Sanchez', 'CC', '200200001', '2022-01-15', 1),
('Luis Fernandez', 'CC', '200200002', '2021-06-10', 1),
('Daniel Ortiz', 'CC', '200200003', '2023-03-20', 1),
('Jhon Martinez', 'CC', '200200004', '2020-09-05', 1),
('Diego Ramirez', 'CC', '200200005', '2024-02-12', 1),
('Oscar Molina', 'CC', '200200006', '2022-11-08', 1),
('Julian Perez', 'CC', '200200007', '2021-04-18', 1),
('Steven Lopez', 'CC', '200200008', '2023-07-01', 1),
('Ricardo Gil', 'CC', '200200009', '2020-05-25', 0),
('Andres Leon', 'CC', '200200010', '2024-08-14', 1);


-- =========================================
-- 3. SERVICIOS (10 registros)
-- =========================================
INSERT INTO Servicios (nombre, valor)
VALUES
('Cambio de aceite', 35000),
('Revision general', 80000),
('Cambio de frenos', 45000),
('Sincronizacion', 70000),
('Cambio de kit de arrastre', 90000),
('Mantenimiento preventivo', 120000),
('Cambio de bateria', 30000),
('Reparacion de pinchazo', 15000),
('Ajuste de valvulas', 65000),
('Diagnostico electrico', 55000);


-- =========================================
-- 4. VENDEDORES (10 registros)
-- =========================================
INSERT INTO Vendedores
(nombre, tipo_documento, documento, fecha_ingreso, estado)
VALUES
('Maria Rodriguez', 'CC', '300300001', '2022-02-01', 1),
('Juan Perez', 'CC', '300300002', '2021-08-15', 1),
('Paula Sanchez', 'CC', '300300003', '2023-01-10', 1),
('Andres Gomez', 'CC', '300300004', '2020-04-20', 1),
('Natalia Castro', 'CC', '300300005', '2024-03-11', 1),
('Sebastian Ruiz', 'CC', '300300006', '2022-09-05', 1),
('Daniela Moreno', 'CC', '300300007', '2021-12-01', 1),
('David Herrera', 'CC', '300300008', '2023-06-18', 1),
('Monica Vargas', 'CC', '300300009', '2020-10-25', 0),
('Cristian Diaz', 'CC', '300300010', '2024-05-02', 1);


-- =========================================
-- 5. CATEGORIAS (10 registros)
-- =========================================
INSERT INTO categorias (nombre)
VALUES
('Lubricantes'),
('Frenos'),
('Transmision'),
('Electricidad'),
('Filtros'),
('Motor'),
('Llantas'),
('Suspension'),
('Refrigeracion'),
('Accesorios');

-- =========================================
-- 6. MOTOS (10 registros)
-- =========================================
INSERT INTO Motos
(marca, modelo, anio, placa, chasis, color, propietario_id)
VALUES
('Yamaha', 'FZ 2.0', 2022, 'ABC12A', 'CHASIS000001', 'Negro', 1),
('Honda', 'CB 125F', 2021, 'DEF34B', 'CHASIS000002', 'Rojo', 2),
('Suzuki', 'GN 125', 2020, 'GHI56C', 'CHASIS000003', 'Azul', 3),
('Bajaj', 'Pulsar NS 200', 2023, 'JKL78D', 'CHASIS000004', 'Negro', 4),
('TVS', 'Apache 160', 2022, 'MNO90E', 'CHASIS000005', 'Blanco', 5),
('AKT', 'NKD 125', 2021, 'PQR12F', 'CHASIS000006', 'Negro', 6),
('Yamaha', 'Crypton', 2019, 'STU34G', 'CHASIS000007', 'Rojo', 7),
('Honda', 'XR 150L', 2024, 'VWX56H', 'CHASIS000008', 'Verde', 8),
('Hero', 'Hunk 160R', 2023, 'YZA78J', 'CHASIS000009', 'Gris', 9),
('Kawasaki', 'Z250', 2022, 'BCD90K', 'CHASIS000010', 'Verde', 10);


-- =========================================
-- 7. REPUESTOS (10 registros)
-- =========================================
INSERT INTO Repuestos
(codigo, nombre, stock, valor, minimo, descripcion, id_categoria)
VALUES
(N'ACE-001', 'Aceite 20W50', 30, 28000, 5, 'Aceite para motor de motocicleta', 1),
(N'FRE-001', 'Pastillas de freno', 20, 18000, 4, 'Pastillas de freno delanteras', 2),
(N'TRA-001', 'Kit de arrastre', 8, 65000, 2, 'Kit de cadena y sprockets', 3),
(N'ELE-001', 'Bujia', 25, 45000, 5, 'Bujia para motor de motocicleta', 4),
(N'FIL-001', 'Filtro de aire', 15, 22000, 3, 'Filtro de aire de repuesto', 5),
(N'MOT-001', 'Piston', 6, 35000, 2, 'Piston para reparacion de motor', 6),
(N'LLA-001', 'Llanta delantera', 5, 120000, 1, 'Llanta delantera para motocicleta', 7),
(N'SUS-001', 'Amortiguador', 7, 80000, 2, 'Amortiguador trasero', 8),
(N'REF-001', 'Refrigerante', 18, 15000, 3, 'Liquido refrigerante', 9),
(N'ACC-001', 'Espejo retrovisor', 12, 40000, 2, 'Espejo retrovisor universal', 10);


-- =========================================
-- 8. ORDENES DE SERVICIO (10 registros)
-- =========================================
INSERT INTO Orden_servicio
(id_moto, fecha_ingreso, fecha_salida, tipo, estado, observaciones)
VALUES
(1, '2025-01-10T08:00:00', '2025-01-10T11:00:00', 'Comun', 'Entregada', 'Cambio de aceite y revision'),
(2, '2025-01-12T09:00:00', '2025-01-12T15:00:00', 'Comun', 'Entregada', 'Revision general'),
(3, '2025-01-15T08:30:00', '2025-01-15T12:00:00', 'Comun', 'Entregada', 'Cambio de frenos'),
(4, '2025-01-18T10:00:00', '2025-01-18T16:00:00', 'Comun', 'Entregada', 'Sincronizacion'),
(5, '2025-01-20T08:00:00', '2025-01-20T14:00:00', 'Comun', 'Entregada', 'Cambio de kit de arrastre'),
(6, '2025-01-22T09:00:00', '2025-01-22T16:00:00', 'Comun', 'Entregada', 'Mantenimiento preventivo'),
(7, '2025-01-25T08:00:00', '2025-01-25T10:00:00', 'Promo', 'Entregada', 'Cambio de bateria'),
(8, '2025-01-27T11:00:00', '2025-01-27T12:30:00', 'Comun', 'Entregada', 'Reparacion de pinchazo'),
(9, '2025-02-01T08:00:00', '2025-02-01T13:00:00', 'Comun', 'Entregada', 'Ajuste de valvulas'),
(10, '2025-02-03T09:00:00', '2025-02-03T12:00:00', 'Garantia', 'Entregada', 'Diagnostico electrico');


-- =========================================
-- 9. DETALLE DE SERVICIO (10 registros)
-- =========================================
INSERT INTO Detalle_servicio
(id_ordenservicio, id_servicio, id_mecanico, valor)
VALUES
(1, 1, 1, 35000),
(2, 2, 2, 80000),
(3, 3, 3, 45000),
(4, 4, 4, 70000),
(5, 5, 5, 90000),
(6, 6, 6, 120000),
(7, 7, 7, 30000),
(8, 8, 8, 15000),
(9, 9, 9, 65000),
(10, 10, 10, 55000);

-- =========================================
-- 10. VENTAS (10 registros)
-- =========================================
INSERT INTO Ventas
(factura, id_cliente, id_ordenservicio, id_vendedor,
 estado, pago, fecha, total)
VALUES
('FV-000001', 1, 1, 1, 1, 'Pagada', '2025-01-10T11:30:00', 91000),
('FV-000002', 2, 2, 2, 1, 'Pagada', '2025-01-12T15:30:00', 98000),
('FV-000003', 3, 3, 3, 1, 'Pendiente Pago', '2025-01-15T12:30:00', 110000),
('FV-000004', 4, 4, 4, 1, 'Pagada', '2025-01-18T16:30:00', 160000),
('FV-000005', 5, 5, 5, 1, 'Pagada', '2025-01-20T14:30:00', 112000),
('FV-000006', 6, 6, 6, 1, 'Pendiente Pago', '2025-01-22T16:30:00', 190000),
('FV-000007', 7, 7, 7, 1, 'Pagada', '2025-01-25T10:30:00', 150000),
('FV-000008', 8, 8, 8, 1, 'Pagada', '2025-01-27T13:00:00', 95000),
('FV-000009', 9, 9, 9, 1, 'Pagada', '2025-02-01T13:30:00', 110000),
('FV-000010', 10, 10, 10, 1, 'Pendiente Pago', '2025-02-03T12:30:00', 95000);


-- =========================================
-- 11. DETALLE DE VENTA (10 registros)
-- =========================================
INSERT INTO Detalle_venta
(id_venta, id_repuesto, cantidad, valor)
VALUES
(1, 1, 2, 28000),
(2, 2, 1, 18000),
(3, 3, 1, 65000),
(4, 4, 2, 45000),
(5, 5, 1, 22000),
(6, 6, 2, 35000),
(7, 7, 1, 120000),
(8, 8, 1, 80000),
(9, 9, 3, 15000),
(10, 10, 1, 40000);