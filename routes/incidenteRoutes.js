const express = require('express');
const router = express.Router();

const incidenteController = require('../controllers/incidenteController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/gestor/incidentes',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.listarIncidentes
);

router.post(
    '/gestor/incidentes',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.cadastrarIncidente
);

router.get(
    '/gestor/incidentes/:id',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.detalhesIncidente
);

router.post(
    '/gestor/incidentes/:id/vincular',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.vincularChamado
);

router.post(
    '/gestor/incidentes/:id/desvincular/:chamadoId',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.desvincularChamado
);

router.post(
    '/gestor/incidentes/:id/encerrar',
    autenticar,
    autorizar('GESTOR'),
    incidenteController.encerrarIncidente
);

module.exports = router;