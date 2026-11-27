import * as productosModel from '../models/productos.model.js';

const CATEGORIAS_VALIDAS = ['golosinas', 'bebidas', 'galletitas', 'otros'];

/**
 * Valida y normaliza los campos de entrada de un producto.
 * Devuelve { error } si falla alguna regla, o { datos } si es válido.
 */
const validarProducto = ({ nombre, categoria, precio, stock }) => {
  const nombreLimpio = typeof nombre === 'string' ? nombre.trim() : '';
  if (!nombreLimpio) {
    return { error: 'El nombre del producto es obligatorio' };
  }
  if (nombreLimpio.length > 200) {
    return { error: 'El nombre no puede superar los 200 caracteres' };
  }

  const categoriaFinal = categoria === undefined || categoria === '' ? 'golosinas' : categoria;
  if (!CATEGORIAS_VALIDAS.includes(categoriaFinal)) {
    return {
      error: `Categoría inválida. Valores permitidos: ${CATEGORIAS_VALIDAS.join(', ')}`
    };
  }

  const precioNum = Number(precio);
  if (precio === undefined || precio === '' || Number.isNaN(precioNum) || precioNum < 0) {
    return { error: 'El precio debe ser un número mayor o igual a 0' };
  }

  const stockNum = stock === undefined || stock === '' ? 0 : Number(stock);
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    return { error: 'El stock debe ser un número entero mayor o igual a 0' };
  }

  return {
    datos: {
      nombre: nombreLimpio,
      categoria: categoriaFinal,
      precio: Number(precioNum.toFixed(2)),
      stock: stockNum
    }
  };
};

const parsearId = (idParam) => {
  const id = Number(idParam);
  return Number.isInteger(id) && id > 0 ? id : null;
};

/**
 * GET /api/productos
 */
export const listar = async (req, res, next) => {
  try {
    const productos = await productosModel.listarPorUsuario(req.usuario.id);
    return res.status(200).json(productos);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/productos/:id
 */
export const obtenerPorId = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const producto = await productosModel.obtenerPorId(id, req.usuario.id);
    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(200).json(producto);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/productos
 */
export const crear = async (req, res, next) => {
  try {
    const { error, datos } = validarProducto(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const productoCreado = await productosModel.crear({
      ...datos,
      usuarioId: req.usuario.id
    });

    return res.status(201).json(productoCreado);
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/productos/:id
 */
export const actualizar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const { error, datos } = validarProducto(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const productoActualizado = await productosModel.actualizar(id, req.usuario.id, datos);
    if (!productoActualizado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(200).json(productoActualizado);
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/productos/:id
 */
export const eliminar = async (req, res, next) => {
  try {
    const id = parsearId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de producto inválido' });
    }

    const eliminado = await productosModel.eliminar(id, req.usuario.id);
    if (!eliminado) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
