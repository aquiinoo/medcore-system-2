const express = require('express');

const controller = require('../controllers/atendimentos.controller');

const router = express.Router();

router.get('/', controller.listarAtendimentos);
router.get('/:id', controller.buscarAtendimentoPorId);
router.post('/', controller.criarAtendimento);
router.put('/:id', controller.atualizarAtendimento);
router.delete('/:id', controller.removerAtendimento);

module.exports = router;
