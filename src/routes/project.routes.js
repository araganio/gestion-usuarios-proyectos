// Rutas de proyectos.
const { Router } = require('express');
const controller = require('../controllers/project.controller');
const { auth, requierePermiso } = require('../middlewares/auth.middleware');
const { PERMISOS } = require('../utils/constants');

const router = Router();

// --- Consultas ---
router.get('/todos', auth, requierePermiso(PERMISOS.VISUALIZAR), controller.getAllProjects);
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
