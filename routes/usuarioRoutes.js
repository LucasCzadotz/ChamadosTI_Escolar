const express = require('express');
const router = express.Router();

const usuarioController = require('../controllers/usuarioController');

router.get('/cadastro', usuarioController.exibirCadastro);

router.post('/cadastro', usuarioController.cadastrarUsuario);

module.exports = router;    