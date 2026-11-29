const express = require('express');
const router = express.Router();

const vinculoController = require('../controllers/vinculoController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/chamados/:id/vinculos',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    vinculoController.exibirFormulario
);

router.post(
    '/chamados/:id/equipamento',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    vinculoController.vincularEquipamento
);

router.post(
    '/chamados/:id/recorrencia',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    vinculoController.vincularRecorrencia
);

router.get(
    '/chamados/:id/consulta-tecnica',
    autenticar,
    autorizar('TECNICO', 'GESTOR'),
    vinculoController.consultarDetalhesTecnicos
);

module.exports = router;