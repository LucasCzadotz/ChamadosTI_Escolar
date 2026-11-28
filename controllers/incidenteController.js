const incidenteService = require('../services/incidenteService');

async function listarIncidentes(req, res, next) {
    try {
        const incidentes = await incidenteService.listarIncidentes();

        res.render('incidentes', {
            incidentes,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function cadastrarIncidente(req, res) {
    try {
        const incidente = await incidenteService.cadastrarIncidente(
            req.body,
            req.usuario.id
        );

        res.redirect(`/gestor/incidentes/${incidente.id}`);
    } catch (erro) {
        res.redirect(
            `/gestor/incidentes?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function detalhesIncidente(req, res, next) {
    try {
        const incidente = await incidenteService.buscarIncidente(
            Number(req.params.id)
        );

        if (!incidente) {
            return res.status(404).send('Incidente não encontrado.');
        }

        const chamadosDisponiveis =
            await incidenteService.listarChamadosSemIncidente();

        res.render('detalhesIncidente', {
            incidente,
            chamadosDisponiveis,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function vincularChamado(req, res) {
    const id = Number(req.params.id);

    try {
        await incidenteService.vincularChamado(
            id,
            Number(req.body.chamadoId),
            req.usuario.id
        );

        res.redirect(`/gestor/incidentes/${id}`);
    } catch (erro) {
        res.redirect(
            `/gestor/incidentes/${id}?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function desvincularChamado(req, res) {
    const id = Number(req.params.id);

    try {
        await incidenteService.desvincularChamado(
            id,
            Number(req.params.chamadoId),
            req.usuario.id
        );

        res.redirect(`/gestor/incidentes/${id}`);
    } catch (erro) {
        res.redirect(
            `/gestor/incidentes/${id}?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function encerrarIncidente(req, res) {
    const id = Number(req.params.id);

    try {
        await incidenteService.encerrarIncidente(
            id,
            req.usuario.id
        );

        res.redirect(`/gestor/incidentes/${id}`);
    } catch (erro) {
        res.redirect(
            `/gestor/incidentes/${id}?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

module.exports = {
    listarIncidentes,
    cadastrarIncidente,
    detalhesIncidente,
    vincularChamado,
    desvincularChamado,
    encerrarIncidente
};