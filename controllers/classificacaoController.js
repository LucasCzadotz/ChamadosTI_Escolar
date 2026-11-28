const classificacaoService = require('../services/classificacaoService');

async function exibirFormulario(req, res, next) {
    try {
        const chamado = await classificacaoService.buscarChamado(
            Number(req.params.id),
            req.usuario
        );

        res.render('corrigirClassificacao', {
            chamado,
            usuario: req.usuario,
            erro: req.query.erro || null,
            sucesso: req.query.sucesso || null
        });
    } catch (erro) {
        if (erro.message === 'Acesso negado.') {
            return res.status(403).send(erro.message);
        }

        if (erro.message === 'Chamado não encontrado.') {
            return res.status(404).send(erro.message);
        }

        if (erro.message === 'Identificador inválido.') {
            return res.status(400).send(erro.message);
        }

        next(erro);
    }
}

async function corrigirClassificacao(req, res) {
    const id = Number(req.params.id);

    try {
        await classificacaoService.corrigirClassificacao(
            id,
            req.body.tipo,
            req.usuario.id
        );

        res.redirect(
            `/chamados/${id}/classificacao?sucesso=1`
        );
    } catch (erro) {
        res.redirect(
            `/chamados/${id}/classificacao?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function consultarHistorico(req, res, next) {
    try {
        const chamado = await classificacaoService.consultarHistorico(
            Number(req.params.id),
            req.usuario
        );

        if (!chamado) {
            return res.status(404).send('Chamado não encontrado.');
        }

        res.render('historicoChamado', {
            chamado
        });
    } catch (erro) {
        if (erro.message === 'Acesso negado.') {
            return res.status(403).send(erro.message);
        }

        if (erro.message === 'Identificador inválido.') {
            return res.status(400).send(erro.message);
        }

        next(erro);
    }
}

module.exports = {
    exibirFormulario,
    corrigirClassificacao,
    consultarHistorico
};