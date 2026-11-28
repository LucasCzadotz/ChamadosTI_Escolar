const classificacaoRepository = require('../repositories/classificacaoRepository');
const chamadoRepository = require('../repositories/chamadoRepository');

const TIPOS_VALIDOS = [
    'PROBLEMA_TECNICO',
    'PEDIDO_ORIENTACAO',
    'PROBLEMA_COLETIVO',
    'NAO_SEI_AO_CERTO'
];

function validarId(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error('Identificador inválido.');
    }
}

async function buscarChamado(chamadoId, usuario) {
    validarId(chamadoId);

    const chamado = await chamadoRepository.buscarPorId(chamadoId);

    if (!chamado) {
        throw new Error('Chamado não encontrado.');
    }

    if (
        usuario.role !== 'GESTOR' &&
        !(usuario.role === 'TECNICO' && chamado.tecnicoId === usuario.id)
    ) {
        throw new Error('Acesso negado.');
    }

    return chamado;
}

async function corrigirClassificacao(chamadoId, novoTipo, autorId) {
    validarId(chamadoId);
    validarId(autorId);

    if (!TIPOS_VALIDOS.includes(novoTipo)) {
        throw new Error('Classificação inválida.');
    }

    return await classificacaoRepository.corrigirClassificacao(
        chamadoId,
        novoTipo,
        autorId
    );
}

async function consultarHistorico(chamadoId, usuario) {
    validarId(chamadoId);

    if (usuario.role !== 'GESTOR') {
        throw new Error('Acesso negado.');
    }

    return await classificacaoRepository.consultarHistorico(chamadoId);
}

module.exports = {
    buscarChamado,
    corrigirClassificacao,
    consultarHistorico
};