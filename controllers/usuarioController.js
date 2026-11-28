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

async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await usuarioService.listarUsuarios();

        res.render('usuarios', {
            usuarios,
            erro: null,
            sucesso: req.query.sucesso === '1'
        });

    } catch (erro) {
        next(erro);
    }
}

async function cadastrarTecnico(req, res, next) {
    try {
        await usuarioService.cadastrarTecnico(req.body);

        res.redirect('/gestor/usuarios?sucesso=1');

    } catch (erro) {
        try {
            const usuarios = await usuarioService.listarUsuarios();

            res.status(400).render('usuarios', {
                usuarios,
                erro: erro.message,
                sucesso: false
            });

        } catch (erro) {
            next(erro);
        }
    }
}

module.exports = {
    exibirCadastro,
    cadastrarUsuario,
    listarUsuarios,
    cadastrarTecnico
};