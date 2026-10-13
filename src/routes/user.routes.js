// Rutas de usuario. Una ruta es la "puerta de entrada": recibe la petición y la
// dirige al controlador; no contiene lógica de negocio.
//
// Cada ruta pasa por dos niveles de seguridad antes del controlador:
//   1. auth                   → ¿está autenticado? (token válido)
//   2. checkRole([ROLES.ADMIN]) → ¿es administrador?
// y además requierePermiso revisa el permiso concreto en la tabla roles_permisos.
const { Router } = require('express');
const controller = require('../controllers/user.controller');
const { auth, checkRole, requierePermiso } = require('../middlewares/auth.middleware');
const { ROLES, PERMISOS } = require('../utils/constants');

const router = Router();
const soloAdmin = checkRole([ROLES.ADMIN]);

// --- Consultas (GET) ---
// OJO con el orden: "/rol/:rol_id" va antes que "/:id", si no Express creería que "rol" es un id.
// En /rol/:rol_id el parámetro es el id del ROL; en /:id es el id del USUARIO.
router.get('/', auth, soloAdmin, requierePermiso(PERMISOS.VISUALIZAR), controller.getUsers);
router.get('/rol/:rol_id', auth, soloAdmin, requierePermiso(PERMISOS.VISUALIZAR), controller.getUsersByRol);
router.get('/:id', auth, soloAdmin, requierePermiso(PERMISOS.VISUALIZAR), controller.getUser);

// --- Crear (POST), actualizar (PUT) y eliminar (DELETE) ---
router.post('/create', auth, soloAdmin, requierePermiso(PERMISOS.CREAR), controller.createUser);
router.put('/update/:id', auth, soloAdmin, requierePermiso(PERMISOS.ACTUALIZAR), controller.updateUser);
router.delete('/delete/:id', auth, soloAdmin, requierePermiso(PERMISOS.ELIMINAR), controller.deleteUser);

module.exports = router;
