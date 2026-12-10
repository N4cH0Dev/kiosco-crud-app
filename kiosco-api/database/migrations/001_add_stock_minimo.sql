-- Migración 001: Agregar umbral configurable stock_minimo a productos
-- Para bases de datos existentes creadas antes del sistema de alertas de stock bajo.

USE kiosco_db;

ALTER TABLE productos
  ADD COLUMN stock_minimo INT NOT NULL DEFAULT 5 AFTER stock;
