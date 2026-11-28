const chamadoService = require('../services/chamadoService');
const equipamentoService = require('../services/equipamentoService');

async function exibirFormulario(req, res, next) {
    try {
        const equipamentos = await equipamentoService.listarEquipamentos();

        res.render('abrirChamado', {
            erro: null,
            equipamentos,
            dados: {}
        });
    } catch (erro) {
        next(erro);
    }
}

async function abrirChamado(req, res, next) {
    try {
        await chamadoService.abrirChamado(
            req.body,
            req.usuario.id
        );

        res.redirect('/');

    } catch (erro) {
        try {
            const equipamentos = await equipamentoService.listarEquipamentos();

            res.status(400).render('abrirChamado', {
                erro: erro.message,
                equipamentos,
                dados: req.body
            });
        } catch (falha) {
            next(falha);
        }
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