const express = require('express');
const router = express.Router();

const ausenciaController = require('../controllers/ausenciaController');
const { autenticar, autorizar } = require('../middlewares/authMiddleware');

router.get(
    '/gestor/ausencias/nova',
    autenticar,
    autorizar('GESTOR'),
    ausenciaController.exibirFormulario
);

router.post(
    '/gestor/ausencias',
    autenticar,
    autorizar('GESTOR'),
    ausenciaController.cadastrarAusencia
);

module.exports = router;