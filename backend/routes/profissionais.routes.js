const express = require('express');

const controller = require('../controllers/profissionais.controller');

const router = express.Router();

router.get('/', controller.listarProfissionais);
router.get('/:id', controller.buscarProfissionalPorId);
router.post('/', controller.criarProfissional);
router.put('/:id', controller.atualizarProfissional);
router.delete('/:id', controller.removerProfissional);

module.exports = router;
