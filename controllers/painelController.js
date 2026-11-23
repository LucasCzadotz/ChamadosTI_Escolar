const chamadoService = require('../services/chamadoService');

async function painelTecnico(req, res, next) {
    try {
        const chamados = await chamadoService.listarChamadosDisponiveis();

        res.render('painelTecnico', {
            chamados,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function painelGestor(req, res, next) {
    try {
        const chamados = await chamadoService.listarTodosChamados();

        res.render('painelGestor', {
            chamados
        });
    } catch (erro) {
        next(erro);
    }
}

async function assumirChamado(req, res, next) {
    try {
        const chamadoId = Number(req.params.id);

        await chamadoService.assumirChamado(chamadoId, req.usuario.id);

        res.redirect('/tecnico/chamados');
    } catch (erro) {
        if (erro.message.includes('reservado') ||
            erro.message.includes('disponível') ||
            erro.message.includes('assumido')) {
            return res.redirect(
                '/tecnico/chamados?erro=' + encodeURIComponent(erro.message)
            );
        }

        next(erro);
    }
}

module.exports = {
    painelTecnico,
    painelGestor,
    assumirChamado
};