const equipamentoService = require('../services/equipamentoService');

async function listarEquipamentos(req, res, next) {
    try {
        const equipamentos = await equipamentoService.listarEquipamentos();

        res.render('equipamentos', {
            equipamentos,
            erro: req.query.erro || null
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
    consultarHistorico
};