import jwt from 'jsonwebtoken';

/**
 * Middleware de autenticación basada en JWT.
 * Extrae el token del encabezado Authorization: Bearer <token>,
 * lo verifica y adjunta el payload decodificado en req.usuario.
 */
export const requiereAutenticacion = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  try {
    const decodificado = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decodificado;
    return next();
  } catch {
    return res.status(403).json({ error: 'Token inválido o expirado' });
  }
};
