// Middlewares de autenticación y autorización.
// Un middleware es una función que se ejecuta en medio del recorrido de la
// petición, ANTES del controlador. Decide si la petición sigue (next) o se detiene.
// Como un vigilante en la puerta: ¿tiene identificación? ¿es válida? ¿puede entrar aquí?
//
//   Autenticación  → ¿quién eres?        (authenticateToken)
//   Autorización   → ¿qué puedes hacer?  (checkRole / requierePermiso)
//
//   401 Unauthorized → no envió token
//   403 Forbidden    → envió token pero no es válido, o no tiene el rol / permiso
const { verificarToken } = require('../services/auth.service');
const { PERMISOS } = require('../utils/constants');

// --- Autenticación: verifica el token ---
const authenticateToken = (req, res, next) => {
  // La cabecera llega así:  Authorization: Bearer <token>
  // split(' ') separa por el espacio y [1] toma la segunda parte: el token.
  // El ?. evita un error si la cabecera Authorization no existe.
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Acceso denegado: no se proporcionó un token' });
  }

  try {
    // Si alguien modificó el token o ya venció, la firma no coincide y verify falla
    req.usuario = verificarToken(token); // guarda los datos del usuario en la petición
    next();                              // todo bien, sigue a la siguiente función
  } catch (error) {
    return res.status(403).json({ message: 'Token no válido o expirado' });
  }
};

// --- Autorización por rol ---
// Uso: router.get('/', authenticateToken, checkRole([ROLES.ADMIN]), controller.x)
const checkRole = (roles) => (req, res, next) => {
  const { rol_id } = req.usuario;

  if (!roles.includes(rol_id)) {
    return res.status(403).json({ message: 'Acceso denegado: no tienes permiso para realizar esta acción' });
  }
  next();
};

// --- Autorización por permiso (tabla roles_permisos) ---
// Uso: router.post('/', authenticateToken, requierePermiso(PERMISOS.CREAR), controller.x)
const requierePermiso = (permisoId) => (req, res, next) => {
  if (!req.usuario || !req.usuario.permisos.includes(permisoId)) {
    const nombre = Object.keys(PERMISOS).find((k) => PERMISOS[k] === permisoId);
    return res.status(403).json({ message: `No tienes el permiso ${nombre}` });
  }
  next();
};

module.exports = {
  authenticateToken,
  checkRole,
  requierePermiso,
  auth: authenticateToken, // alias: las rutas usan "auth"
};
