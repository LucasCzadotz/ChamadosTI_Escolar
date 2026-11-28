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

router.get(
    '/tecnico/atendimentos',
    autenticar,
    autorizar('TECNICO'),
    painelController.meusAtendimentos
);

router.post(
    '/tecnico/chamados/:id/iniciar',
    autenticar,
    autorizar('TECNICO'),
    painelController.iniciarAtendimento
);

router.post(
    '/tecnico/chamados/:id/aguardar',
    autenticar,
    autorizar('TECNICO'),
    painelController.aguardarRecurso
);

router.post(
    '/tecnico/chamados/:id/retomar',
    autenticar,
    autorizar('TECNICO'),
    painelController.retomarAtendimento
);

router.post(
    '/tecnico/chamados/:id/intervencoes',
    autenticar,
    autorizar('TECNICO'),
    painelController.registrarIntervencao
);

router.post(
    '/tecnico/chamados/:id/encerrar',
    autenticar,
    autorizar('TECNICO'),
    painelController.encerrarChamado
);

module.exports = router;