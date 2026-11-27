import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import * as usuariosModel from '../models/usuarios.model.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/registro
 * Registra un nuevo usuario hasheando su contraseña con bcrypt.
 */
export const registro = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Debe proporcionar un email válido' });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const existente = await usuariosModel.buscarPorEmail(email);
    if (existente) {
      return res.status(409).json({ error: 'Ya existe un usuario registrado con ese email' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const nuevoUsuario = await usuariosModel.crear({ email, password_hash });

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: nuevoUsuario
    });
  } catch (error) {
    // Manejo defensivo ante condiciones de carrera sobre el índice UNIQUE de email
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe un usuario registrado con ese email' });
    }
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Verifica credenciales y emite un token JWT con expiración de 2 horas.
 */
export const login = async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const usuario = await usuariosModel.buscarPorEmail(email);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    return res.status(200).json({
      token,
      usuario: {
        id: usuario.id,
        email: usuario.email
      }
    });
  } catch (error) {
    return next(error);
  }
};
