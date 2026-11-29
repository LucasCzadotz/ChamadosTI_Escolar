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
        let recorrencias = [];

        if (chamado.equipamentoId) {
            const equipamento = await equipamentoService.consultarHistorico(
                chamado.equipamentoId
            );

            if (equipamento) {
                chamadosAnteriores = equipamento.chamados.filter(
                    anterior => anterior.criadoEm < chamado.criadoEm
                );

                recorrencias = equipamento.chamados.filter(
                    item => item.chamadoAnteriorId === chamado.id
                );
            }
        }

        const podeAlterarEquipamento =
            !chamado.chamadoAnteriorId && recorrencias.length === 0;

        res.render('vincularChamado', {
            chamado,
            equipamentos,
            chamadosAnteriores,
            recorrencias,
            podeAlterarEquipamento,
            usuario: req.usuario,
            erro: req.query.erro || null,
            sucesso: req.query.sucesso === '1'
        });
    } catch (erro) {
        next(erro);
    }
}

async function vincularEquipamento(req, res) {
    const id = Number(req.params.id);

    try {
        const equipamentoId = req.body.equipamentoId === 'remover'
            ? null
            : Number(req.body.equipamentoId);

        await chamadoService.vincularEquipamento(
            id,
            equipamentoId,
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
        const chamadoAnteriorId = req.body.chamadoAnteriorId === 'remover'
            ? null
            : Number(req.body.chamadoAnteriorId);

        await chamadoService.vincularRecorrencia(
            id,
            chamadoAnteriorId,
            req.usuario.id
        );

        res.redirect(`/chamados/${id}/vinculos`);
    } catch (erro) {
        res.redirect(
            `/chamados/${id}/vinculos?erro=${encodeURIComponent(erro.message)}`
        );
    }
}

async function consultarDetalhesTecnicos(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).send('Chamado inválido.');
        }

        const chamado = await chamadoService.consultarDetalhesTecnicos(id);

        if (!chamado) {
            return res.status(404).send('Chamado não encontrado.');
        }

        res.render('consultaTecnicaChamado', {
            chamado,
            usuario: req.usuario
        });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    exibirFormulario,
    vincularEquipamento,
    vincularRecorrencia,
    consultarDetalhesTecnicos
};