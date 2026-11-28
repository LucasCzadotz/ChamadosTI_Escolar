const express = require('express');
const router = express.Router();

const usuarioController = require('../controllers/usuarioController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get('/cadastro', usuarioController.exibirCadastro);

router.post('/cadastro', usuarioController.cadastrarUsuario);

router.get(
    '/gestor/usuarios',
    autenticar,
    autorizar('GESTOR'),
    usuarioController.listarUsuarios
);

router.post(
    '/gestor/usuarios/tecnicos',
    autenticar,
    autorizar('GESTOR'),
    usuarioController.cadastrarTecnico
);

module.exports = router;