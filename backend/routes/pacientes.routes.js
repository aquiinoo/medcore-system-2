const express = require('express');

const controller = require('../controllers/pacientes.controller');

const router = express.Router();

router.get('/', controller.listarPacientes);
router.get('/:id', controller.buscarPacientePorId);
router.post('/', controller.criarPaciente);
router.put('/:id', controller.atualizarPaciente);
router.delete('/:id', controller.removerPaciente);

module.exports = router;
