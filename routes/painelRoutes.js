const express = require('express');
const router = express.Router();

const painelController = require('../controllers/painelController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/tecnico/chamados',
    autenticar,
    autorizar('TECNICO'),
    painelController.painelTecnico
);

router.post(
    '/tecnico/chamados/:id/assumir',
    autenticar,
    autorizar('TECNICO'),
    painelController.assumirChamado
);

router.get(
    '/gestor/chamados',
    autenticar,
    autorizar('GESTOR'),
    painelController.painelGestor
);

router.post(
    '/gestor/chamados/:id/atribuir',
    autenticar,
    autorizar('GESTOR'),
    painelController.atribuirChamado
);

router.post(
    '/gestor/chamados/:id/transferir',
    autenticar,
    autorizar('GESTOR'),
    painelController.transferirChamado
);

router.post(
    '/gestor/chamados/:id/devolver',
    autenticar,
    autorizar('GESTOR'),
    painelController.devolverChamado
);

module.exports = router;