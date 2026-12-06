// Rutas de proyectos.
const { Router } = require('express');
const controller = require('../controllers/project.controller');
const { auth, checkRole, requierePermiso } = require('../middlewares/auth.middleware');
const { ROLES, PERMISOS } = require('../utils/constants');

const router = Router();

// --- Consultas ---
router.get('/todos', auth, checkRole([ROLES.ADMIN]), controller.getAllProjects); // solo administradores
router.get('/', auth, requierePermiso(PERMISOS.VISUALIZAR), controller.getProjects);
router.get('/:id', auth, requierePermiso(PERMISOS.VISUALIZAR), controller.getProject);

// --- Modificaciones ---
router.post('/create', auth, requierePermiso(PERMISOS.CREAR), controller.createProject);
router.put('/update/:id', auth, requierePermiso(PERMISOS.ACTUALIZAR), controller.updateProject);
router.delete('/delete/:id', auth, requierePermiso(PERMISOS.ELIMINAR), controller.deleteProject);

// --- Asociaciones: usuarios dentro de un proyecto ---
router.post('/:id/usuarios', auth, requierePermiso(PERMISOS.CREAR), controller.assignUsers);
router.delete('/:id/usuarios/:usuario_id', auth, requierePermiso(PERMISOS.ELIMINAR), controller.removeUser);

module.exports = router;
