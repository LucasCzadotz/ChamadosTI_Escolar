const chamadoService = require('../services/chamadoService');

function exibirFormulario(req, res) {
    res.render('abrirChamado', { erro: null });
}

async function abrirChamado(req, res) {
    try {
        await chamadoService.abrirChamado(
            req.body,
            req.usuario.id
        );

        res.redirect('/');

    } catch (erro) {
        res.status(400).render('abrirChamado', {
            erro: erro.message
        });
    }
}

async function exibirMeusChamados(req, res, next) {
    try {
        const chamados = await chamadoService.listarMeusChamados(req.usuario.id);

        res.render('meusChamados', {
            chamados
        });
    } catch (erro) {
        next(erro);
    }
}

async function exibirDetalhes(req, res, next) {
    try {
        const chamadoId = Number(req.params.id);

        const chamado = await chamadoService.buscarMeuChamado(
            chamadoId,
            req.usuario.id
        );

        if (!chamado) {
            return res.status(404).send('Chamado não encontrado.');
        }

        res.render('detalhesChamado', { chamado });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    exibirFormulario,
    abrirChamado,
    exibirMeusChamados,
    exibirDetalhes
};