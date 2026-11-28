const chamadoService = require('../services/chamadoService');
const chamadoRepository = require('../repositories/chamadoRepository');
const equipamentoService = require('../services/equipamentoService');

async function exibirFormulario(req, res, next) {
    try {
        const chamadoId = Number(req.params.id);

        if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
            return res.status(400).send('Chamado inválido.');
        }

        const chamado = await chamadoRepository.buscarPorId(chamadoId);

        if (!chamado) {
            return res.status(404).send('Chamado não encontrado.');
        }

        if (
            req.usuario.role !== 'GESTOR' &&
            !(req.usuario.role === 'TECNICO' &&
                chamado.tecnicoId === req.usuario.id)
        ) {
            return res.status(403).send('Acesso negado.');
        }

        const equipamentos = await equipamentoService.listarEquipamentos();

        let chamadosAnteriores = [];
        let possuiRecorrencias = false;

        if (chamado.equipamentoId) {
            const equipamento = await equipamentoService.consultarHistorico(
                chamado.equipamentoId
            );

            if (equipamento) {
                chamadosAnteriores = equipamento.chamados.filter(
                    anterior => anterior.criadoEm < chamado.criadoEm
                );

                possuiRecorrencias = equipamento.chamados.some(
                    item => item.chamadoAnteriorId === chamado.id
                );
            }
        }

        const podeAlterarEquipamento =
            !chamado.chamadoAnteriorId && !possuiRecorrencias;

        res.render('vincularChamado', {
            chamado,
            equipamentos,
            chamadosAnteriores,
            podeAlterarEquipamento,
            usuario: req.usuario,
            erro: req.query.erro || null
        });
    } catch (erro) {
        next(erro);
    }
}

async function vincularEquipamento(req, res) {
    const id = Number(req.params.id);

    try {
        await chamadoService.vincularEquipamento(
            id,
            Number(req.body.equipamentoId),
            req.usuario.id
        );

        res.redirect(`/chamados/${id}/vinculos`);
    } catch (erro) {
        res.redirect(
            `/chamados/${id}/vinculos?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function vincularRecorrencia(req, res) {
    const id = Number(req.params.id);

    try {
        await chamadoService.vincularRecorrencia(
            id,
            Number(req.body.chamadoAnteriorId),
            req.usuario.id
        );

        res.redirect(`/chamados/${id}/vinculos`);
    } catch (erro) {
        res.redirect(
            `/chamados/${id}/vinculos?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

module.exports = {
    exibirFormulario,
    vincularEquipamento,
    vincularRecorrencia
};