const usuarioService = require('../services/usuarioService');

function exibirCadastro(req, res) {
    res.render('cadastro', { erro: null });
}

async function cadastrarUsuario(req, res) {
    try {
        const dados = {
            ...req.body,
            role: 'SOLICITANTE'
        };

        await usuarioService.cadastrarUsuario(dados);

        res.redirect('/');

    } catch (erro) {
        res.status(400).render('cadastro', {
            erro: erro.message
        });
    }
}

module.exports = {
    exibirCadastro,
    cadastrarUsuario
};
