const express = require('express');
const router = express.Router();

const homeController = require('../controllers/homeController');
const { autenticar } = require('../middlewares/authMiddleware');

router.get('/', autenticar, homeController.exibirInicio);

module.exports = router;