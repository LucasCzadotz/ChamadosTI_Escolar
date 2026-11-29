const bcrypt = require('bcrypt');
const usuarioRepository = require('../repositories/usuarioRepository');

async function cadastrarUsuario(dados) {
    const { nomeCompleto, email, senha, role } = dados;

    if (typeof nomeCompleto !== 'string' || !nomeCompleto.trim()) {
        throw new Error('Informe o nome completo.');
    }

    if (typeof email !== 'string' || !email.trim()) {
        throw new Error('Informe o e-mail.');
    }

    const emailNormalizado = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
        throw new Error('Informe um e-mail válido.');
    }

    if (typeof senha !== 'string' || senha.length < 8) {
        throw new Error('A senha deve possuir pelo menos 8 caracteres.');
    }

    if (Buffer.byteLength(senha, 'utf8') > 72) {
        throw new Error('A senha excede o tamanho permitido.');
    }

    const perfisPermitidos = ['SOLICITANTE', 'TECNICO', 'GESTOR'];

    if (!perfisPermitidos.includes(role)) {
        throw new Error('Perfil de usuário inválido.');
    }

    const usuarioExistente = await usuarioRepository.buscarPorEmail(emailNormalizado);

    if (usuarioExistente) {
        throw new Error('Este e-mail já está cadastrado.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await usuarioRepository.cadastrar({
        nomeCompleto: nomeCompleto.trim(),
        email: emailNormalizado,
        senha: senhaHash,
        role
    });

    const { senha: _, ...usuarioSemSenha } = usuario;

    return usuarioSemSenha;
}

async function listarUsuarios() {
    return await usuarioRepository.listarTodos();
}

async function cadastrarTecnico(dados) {
    return await cadastrarUsuario({
        ...dados,
        role: 'TECNICO'
    });
}

module.exports = {
    cadastrarUsuario,
    listarUsuarios,
    cadastrarTecnico
};