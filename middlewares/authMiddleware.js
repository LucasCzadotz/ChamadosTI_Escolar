
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../repositories/usuarioRepository');

async function autenticar(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return res.redirect('/login');
    }

    let dadosToken;

    try {
        dadosToken = jwt.verify(token, process.env.JWT_SECRET);
    } catch (erro) {
        res.clearCookie('token');
        return res.redirect('/login');
    }

    try {
        const usuario = await usuarioRepository.buscarPorId(dadosToken.id);

        if (!usuario) {
            res.clearCookie('token');
            return res.redirect('/login');
        }

        req.usuario = {
            id: usuario.id,
            nomeCompleto: usuario.nomeCompleto,
            email: usuario.email,
            role: usuario.role
        };

        next();
    } catch (erro) {
        next(erro);
    }
}

function autorizar(...perfisPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).send('Usuário não autenticado.');
        }

        if (!perfisPermitidos.includes(req.usuario.role)) {
            return res.status(403).send('Acesso negado.');
        }

        next();
    };
}

module.exports = {
    autenticar,
    autorizar
};
