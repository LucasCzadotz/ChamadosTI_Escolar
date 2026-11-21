
const bcrypt = require('bcrypt');
const usuarioRepository = require('../repositories/usuarioRepository');

async function cadastrarUsuario(dados) {
    const { nomeCompleto, email, senha, role } = dados;
    if (!nomeCompleto || !email || !senha || !role) {
        throw new Error('Todos os campos são obrigatórios.');
    }

    const perfisPermitidos = ['SOLICITANTE', 'TECNICO', 'GESTOR'];

    if (!perfisPermitidos.includes(role)) {
        throw new Error('Perfil de usuário inválido.');
    }

    const usuarioExistente = await usuarioRepository.buscarPorEmail(email);

    if (usuarioExistente) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await usuarioRepository.cadastrar({
        nomeCompleto,
        email,
        senha: senhaHash,
        role
    });

    const { senha: _, ...usuarioSemSenha } = usuario;

    return usuarioSemSenha;
}

module.exports = {
    cadastrarUsuario
};
