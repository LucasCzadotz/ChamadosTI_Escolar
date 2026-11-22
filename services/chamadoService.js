const chamadoRepository = require('../repositories/chamadoRepository');

async function abrirChamado(dados, solicitanteId) {
    const { tipo, localizacao, descricao } = dados;

    if (!tipo || !localizacao || !descricao) {
        throw new Error('Todos os campos são obrigatórios.');
    }

    const tiposPermitidos = [
        'PROBLEMA_TECNICO',
        'PEDIDO_ORIENTACAO',
        'PROBLEMA_COLETIVO',
        'NAO_SEI_AO_CERTO'
    ];

    if (!tiposPermitidos.includes(tipo)) {
        throw new Error('Tipo de chamado inválido.');
    }

    if (!localizacao.trim() || !descricao.trim()) {
        throw new Error('Localização e descrição não podem estar vazias.');
    }

    if (!Number.isInteger(solicitanteId) || solicitanteId <= 0) {
        throw new Error('Solicitante inválido.');
    }

    const chamado = await chamadoRepository.cadastrar({
        tipo,
        localizacao: localizacao.trim(),
        descricao: descricao.trim(),
        solicitanteId
    });

    return chamado;
}


async function listarMeusChamados(solicitanteId) {
    if (!Number.isInteger(solicitanteId) || solicitanteId <= 0) {
        throw new Error('Solicitante inválido.');
    }

    return await chamadoRepository.listarPorSolicitante(solicitanteId);
}

async function buscarMeuChamado(chamadoId, solicitanteId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    const chamado = await chamadoRepository.buscarPorId(chamadoId);

    if (!chamado || chamado.solicitanteId !== solicitanteId) {
        return null;
    }

    return chamado;
}

module.exports = {
    abrirChamado,
    listarMeusChamados,
    buscarMeuChamado
};