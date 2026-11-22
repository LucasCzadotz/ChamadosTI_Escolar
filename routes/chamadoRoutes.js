const express = require('express');
const router = express.Router();

const chamadoController = require('../controllers/chamadoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/chamados/novo',
    autenticar,
    autorizar('SOLICITANTE'),
    chamadoController.exibirFormulario
);

router.post(
    '/chamados',
    autenticar,
    autorizar('SOLICITANTE'),
    chamadoController.abrirChamado
);

router.get(
    '/chamados/meus',
    autenticar,
    autorizar('SOLICITANTE'),
    chamadoController.exibirMeusChamados
);

router.get(
    '/chamados/:id',
    autenticar,
    autorizar('SOLICITANTE'),
    chamadoController.exibirDetalhes
);

module.exports = router;