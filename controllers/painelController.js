const chamadoService = require('../services/chamadoService');
const usuarioRepository = require('../repositories/usuarioRepository');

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
        const tecnicos = await usuarioRepository.listarTecnicos();

        res.render('painelGestor', {
            chamados,
            tecnicos,
            erro: req.query.erro || null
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

async function atribuirChamado(req, res, next) {
    try {
        await chamadoService.atribuirPeloGestor(
            Number(req.params.id),
            Number(req.body.tecnicoId),
            req.usuario.id
        );

        res.redirect('/gestor/chamados');
    } catch (erro) {
        res.redirect(
            '/gestor/chamados?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function transferirChamado(req, res) {
    try {
        await chamadoService.transferirChamado(
            Number(req.params.id),
            Number(req.body.tecnicoId),
            req.usuario.id
        );

        res.redirect('/gestor/chamados');
    } catch (erro) {
        res.redirect(
            '/gestor/chamados?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function devolverChamado(req, res) {
    try {
        await chamadoService.devolverChamado(
            Number(req.params.id),
            req.usuario.id
        );

        res.redirect('/gestor/chamados');
    } catch (erro) {
        res.redirect(
            '/gestor/chamados?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function meusAtendimentos(req, res, next) {
    try {
        const chamados = await chamadoService.listarChamadosDoTecnico(
            req.usuario.id
        );

        res.render('meusAtendimentos', {
            chamados,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function iniciarAtendimento(req, res) {
    try {
        await chamadoService.iniciarAtendimento(
            Number(req.params.id),
            req.usuario.id
        );

        res.redirect('/tecnico/atendimentos');
    } catch (erro) {
        res.redirect(
            '/tecnico/atendimentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function aguardarRecurso(req, res) {
    try {
        await chamadoService.aguardarRecurso(
            Number(req.params.id),
            req.usuario.id,
            req.body.motivo
        );

        res.redirect('/tecnico/atendimentos');
    } catch (erro) {
        res.redirect(
            '/tecnico/atendimentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function retomarAtendimento(req, res) {
    try {
        await chamadoService.retomarAtendimento(
            Number(req.params.id),
            req.usuario.id
        );

        res.redirect('/tecnico/atendimentos');
    } catch (erro) {
        res.redirect(
            '/tecnico/atendimentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function registrarIntervencao(req, res) {
    try {
        await chamadoService.registrarIntervencao(
            Number(req.params.id),
            req.usuario.id,
            req.body.descricao
        );

        res.redirect('/tecnico/atendimentos');
    } catch (erro) {
        res.redirect(
            '/tecnico/atendimentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

async function encerrarChamado(req, res) {
    try {
        await chamadoService.encerrarChamado(
            Number(req.params.id),
            req.usuario.id,
            req.body.observacaoFinal,
            req.body.defeitoNaoReproduzido === 'on'
        );

        res.redirect('/tecnico/atendimentos');
    } catch (erro) {
        res.redirect(
            '/tecnico/atendimentos?erro=' + encodeURIComponent(erro.message)
        );
    }
}

module.exports = {
    painelTecnico,
    painelGestor,
    assumirChamado,
    atribuirChamado,
    transferirChamado,
    devolverChamado,
    meusAtendimentos,
    iniciarAtendimento,
    aguardarRecurso,
    retomarAtendimento,
    registrarIntervencao,
    encerrarChamado
};