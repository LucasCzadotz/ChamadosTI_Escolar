const express = require('express');
const router = express.Router();

const equipamentoController = require('../controllers/equipamentoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/equipamentos',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    equipamentoController.listarEquipamentos
);

router.post(
    '/equipamentos',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    equipamentoController.cadastrarEquipamento
);

router.get(
    '/equipamentos/:id/historico',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    equipamentoController.consultarHistorico
);

router.get(
    '/equipamentos/:id/editar',
    autenticar,
    autorizar('GESTOR'),
    equipamentoController.exibirEdicao
);

router.post(
    '/equipamentos/:id/editar',
    autenticar,
    autorizar('GESTOR'),
    equipamentoController.editarEquipamento
);

module.exports = router;