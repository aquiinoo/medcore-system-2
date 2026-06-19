const express = require('express');

const controller = require('../controllers/especialidades.controller');

const router = express.Router();

router.get('/', controller.listarEspecialidades);
router.get('/:id', controller.buscarEspecialidadePorId);
router.post('/', controller.criarEspecialidade);
router.put('/:id', controller.atualizarEspecialidade);
router.delete('/:id', controller.removerEspecialidade);

module.exports = router;
