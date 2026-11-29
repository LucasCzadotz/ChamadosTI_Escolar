const express = require('express');
const router = express.Router();
const { rateLimit } = require('express-rate-limit');

const authController = require('../controllers/authController');

const limitarLogin = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (req, res) => {
        res.status(429).render('login', {
            erro: 'Muitas tentativas de login. Tente novamente mais tarde.'
        });
    }
});

router.get('/login', authController.exibirLogin);
router.post('/login', limitarLogin, authController.realizarLogin);
router.post('/logout', authController.logout);

module.exports = router;