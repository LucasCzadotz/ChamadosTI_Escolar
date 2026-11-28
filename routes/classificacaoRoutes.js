const express = require('express');
const router = express.Router();

const classificacaoController = require('../controllers/classificacaoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/chamados/:id/classificacao',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    classificacaoController.exibirFormulario
);

router.post(
    '/chamados/:id/classificacao',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    classificacaoController.corrigirClassificacao
);

router.get(
    '/gestor/chamados/:id/historico',
    autenticar,
    autorizar('GESTOR'),
    classificacaoController.consultarHistorico
);

module.exports = router;