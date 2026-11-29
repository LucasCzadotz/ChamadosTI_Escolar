const equipamentoService = require('../services/equipamentoService');

async function listarEquipamentos(req, res, next) {
    try {
        const equipamentos = await equipamentoService.listarEquipamentos();

        res.render('equipamentos', {
            equipamentos,
            usuario: req.usuario,
            erro: req.query.erro || null,
            sucesso: req.query.sucesso === '1'
        });
    } catch (erro) {
        next(erro);
    }
}

async function cadastrarEquipamento(req, res, next) {
    try {
        await equipamentoService.cadastrarEquipamento(req.body);

        res.redirect('/equipamentos');
    } catch (erro) {
        res.redirect(
            '/equipamentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function exibirEdicao(req, res, next) {
    try {
        const equipamento = await equipamentoService.buscarEquipamento(
            Number(req.params.id)
        );

        if (!equipamento) {
            return res.status(404).send('Equipamento não encontrado.');
        }

        res.render('editarEquipamento', {
            equipamento,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function editarEquipamento(req, res) {
    try {
        await equipamentoService.editarEquipamento(
            Number(req.params.id),
            req.body
        );

        res.redirect('/equipamentos?sucesso=1');
    } catch (erro) {
        res.redirect(
            '/equipamentos/' + req.params.id +
            '/editar?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function consultarHistorico(req, res, next) {
    try {
        const equipamento = await equipamentoService.consultarHistorico(
            Number(req.params.id)
        );

        if (!equipamento) {
            return res.status(404).send('Equipamento não encontrado.');
        }

        res.render('historicoEquipamento', { equipamento });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    listarEquipamentos,
    cadastrarEquipamento,
    exibirEdicao,
    editarEquipamento,
    consultarHistorico
};