const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../repositories/usuarioRepository');

async function login(email, senha) {
    if (
        typeof email !== 'string' ||
        !email.trim() ||
        typeof senha !== 'string' ||
        !senha
    ) {
        throw new Error('E-mail e senha são obrigatórios.');
    }

    if (Buffer.byteLength(senha, 'utf8') > 72) {
        throw new Error('E-mail ou senha inválidos.');
    }

    const usuario = await usuarioRepository.buscarPorEmail(
        email.trim().toLowerCase()
    );

    if (!usuario) {
        throw new Error('E-mail ou senha inválidos.');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
        throw new Error('E-mail ou senha inválidos.');
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            role: usuario.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '2h'
        }
    );

    return token;
}

module.exports = {
    login
};