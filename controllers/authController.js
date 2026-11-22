
const authService = require('../services/authService');

function exibirLogin(req, res) {
    res.render('login', { erro: null });
}

async function realizarLogin(req, res) {
    try {
        const { email, senha } = req.body;

        const token = await authService.login(email, senha);

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 2 * 60 * 60 * 1000
        });

        res.redirect('/');

    } catch (erro) {
        res.status(401).render('login', {
            erro: erro.message
        });
    }
}

function logout(req, res) {
    res.clearCookie('token');
    res.redirect('/login');
}

module.exports = {
    exibirLogin,
    realizarLogin,
    logout
};
