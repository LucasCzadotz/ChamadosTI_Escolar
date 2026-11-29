const chamadoRepository = require('../repositories/chamadoRepository');
const usuarioRepository = require('../repositories/usuarioRepository');
const ausenciaRepository = require('../repositories/ausenciaRepository');
const intervencaoRepository = require('../repositories/intervencaoRepository');
const equipamentoRepository = require('../repositories/equipamentoRepository');

async function abrirChamado(dados, solicitanteId) {
    const { tipo, localizacao, descricao, equipamentoId } = dados;

    const tiposPermitidos = [
        'PROBLEMA_TECNICO',
        'PEDIDO_ORIENTACAO',
        'PROBLEMA_COLETIVO',
        'NAO_SEI_AO_CERTO'
    ];

    if (!tiposPermitidos.includes(tipo)) {
        throw new Error('Tipo de chamado inválido.');
    }

    if (typeof localizacao !== 'string' || !localizacao.trim() ||
        typeof descricao !== 'string' || !descricao.trim()) {
        throw new Error('Localização e descrição são obrigatórias.');
    }

    if (!Number.isInteger(solicitanteId) || solicitanteId <= 0) {
        throw new Error('Solicitante inválido.');
    }

    let equipamentoSelecionado = null;

    if (equipamentoId !== undefined && equipamentoId !== null && equipamentoId !== '') {
        if (typeof equipamentoId !== 'string' || !/^\d+$/.test(equipamentoId)) {
            throw new Error('Equipamento inválido.');
        }

        equipamentoSelecionado = Number(equipamentoId);

        if (!Number.isSafeInteger(equipamentoSelecionado) || equipamentoSelecionado <= 0) {
            throw new Error('Equipamento inválido.');
        }

        const equipamento = await equipamentoRepository.buscarPorId(
            equipamentoSelecionado
        );

        if (!equipamento) {
            throw new Error('Equipamento não encontrado.');
        }
    }

    const chamado = await chamadoRepository.cadastrar({
        tipo,
        localizacao: localizacao.trim(),
        descricao: descricao.trim(),
        solicitanteId,
        equipamentoId: equipamentoSelecionado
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

async function estaLiberadoParaTecnico(chamado) {
    if (chamado.status !== 'DISPONIVEL' || chamado.tecnicoId !== null) {
        return false;
    }

    const agora = new Date();

    if (chamado.liberadoEm && chamado.liberadoEm <= agora) {
        return true;
    }

    const tempoDecorrido = agora.getTime() - chamado.criadoEm.getTime();
    const cincoMinutos = 5 * 60 * 1000;

    if (tempoDecorrido >= cincoMinutos) {
        return true;
    }

    const ausencia = await ausenciaRepository.buscarAusenciaNoPeriodo(
        chamado.criadoEm
    );

    return Boolean(ausencia);
}

async function assumirChamado(chamadoId, tecnicoId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    if (!Number.isInteger(tecnicoId) || tecnicoId <= 0) {
        throw new Error('Técnico inválido.');
    }

    const tecnico = await usuarioRepository.buscarPorId(tecnicoId);

    if (!tecnico || tecnico.role !== 'TECNICO') {
        throw new Error('Somente técnicos podem assumir chamados.');
    }

    const chamado = await chamadoRepository.buscarPorId(chamadoId);

    if (!chamado) {
        throw new Error('Chamado não encontrado.');
    }

    if (chamado.status !== 'DISPONIVEL' || chamado.tecnicoId !== null) {
        throw new Error('Este chamado não está disponível.');
    }

    if (!await estaLiberadoParaTecnico(chamado)) {
        throw new Error('Este chamado ainda está reservado para o Gestor.');
    }

    const resultado = await chamadoRepository.assumirChamado(
        chamadoId,
        tecnicoId
    );

    if (resultado.count === 0) {
        throw new Error('Este chamado já foi assumido por outro técnico.');
    }

    return await chamadoRepository.buscarPorId(chamadoId);
}

async function listarChamadosDisponiveis() {
    const chamados = await chamadoRepository.listarDisponiveis();

    return await Promise.all(chamados.map(async chamado => ({
        ...chamado,
        liberado: await estaLiberadoParaTecnico(chamado)
    })));
}

async function listarTodosChamados() {
    return await chamadoRepository.listarTodos();
}

async function atribuirPeloGestor(chamadoId, tecnicoId, gestorId) {
    if ([chamadoId, tecnicoId, gestorId].some(
        id => !Number.isInteger(id) || id <= 0
    )) {
        throw new Error('Identificadores inválidos.');
    }

    const gestor = await usuarioRepository.buscarPorId(gestorId);

    if (!gestor || gestor.role !== 'GESTOR') {
        throw new Error('Apenas gestores podem atribuir chamados.');
    }

    const tecnico = await usuarioRepository.buscarPorId(tecnicoId);

    if (!tecnico || tecnico.role !== 'TECNICO') {
        throw new Error('O responsável selecionado não é um técnico.');
    }

    const resultado = await chamadoRepository.atribuirPeloGestor(
        chamadoId,
        tecnicoId,
        gestorId
    );

    if (resultado.count === 0) {
        throw new Error('Chamado inexistente ou não disponível para atribuição.');
    }

    return await chamadoRepository.buscarPorId(chamadoId);
}

async function transferirChamado(chamadoId, tecnicoId, gestorId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0 ||
        !Number.isInteger(tecnicoId) || tecnicoId <= 0) {
        throw new Error('Identificadores inválidos.');
    }

    const gestor = await usuarioRepository.buscarPorId(gestorId);

    if (!gestor || gestor.role !== 'GESTOR') {
        throw new Error('Somente gestores podem transferir chamados.');
    }

    const tecnico = await usuarioRepository.buscarPorId(tecnicoId);

    if (!tecnico || tecnico.role !== 'TECNICO') {
        throw new Error('Técnico inválido.');
    }

    return await chamadoRepository.transferirChamado(
        chamadoId,
        tecnicoId,
        gestorId
    );
}

async function devolverChamado(chamadoId, gestorId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    const gestor = await usuarioRepository.buscarPorId(gestorId);

    if (!gestor || gestor.role !== 'GESTOR') {
        throw new Error('Somente gestores podem devolver chamados.');
    }

    return await chamadoRepository.devolverChamado(
        chamadoId,
        gestorId
    );
}

async function listarChamadosDoTecnico(tecnicoId) {
    return await chamadoRepository.listarPorTecnico(tecnicoId);
}

async function validarTecnico(tecnicoId) {
    const tecnico = await usuarioRepository.buscarPorId(tecnicoId);

    if (!tecnico || tecnico.role !== 'TECNICO') {
        throw new Error('Somente técnicos podem realizar esta operação.');
    }
}

async function iniciarAtendimento(chamadoId, tecnicoId) {
    await validarTecnico(tecnicoId);

    return await chamadoRepository.alterarEstado(
        chamadoId,
        tecnicoId,
        ['ATRIBUIDO'],
        'EM_ANDAMENTO'
    );
}

async function aguardarRecurso(chamadoId, tecnicoId, motivo) {
    await validarTecnico(tecnicoId);

    if (typeof motivo !== 'string' || !motivo.trim()) {
        throw new Error('Informe o motivo da espera.');
    }

    return await chamadoRepository.alterarEstado(
        chamadoId,
        tecnicoId,
        ['EM_ANDAMENTO'],
        'AGUARDANDO_RECURSO',
        motivo.trim()
    );
}

async function retomarAtendimento(chamadoId, tecnicoId) {
    await validarTecnico(tecnicoId);

    return await chamadoRepository.alterarEstado(
        chamadoId,
        tecnicoId,
        ['AGUARDANDO_RECURSO'],
        'EM_ANDAMENTO'
    );
}

async function registrarIntervencao(chamadoId, tecnicoId, descricao) {
    await validarTecnico(tecnicoId);

    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    if (typeof descricao !== 'string' || !descricao.trim()) {
        throw new Error('Informe a descrição da intervenção.');
    }

    return await intervencaoRepository.cadastrar(
        chamadoId,
        tecnicoId,
        descricao.trim()
    );
}

async function encerrarChamado(chamadoId, tecnicoId, observacaoFinal) {
    await validarTecnico(tecnicoId);

    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    if (typeof observacaoFinal !== 'string' || observacaoFinal.trim().length < 20) {
        throw new Error('A observação final deve possuir pelo menos 20 caracteres.');
    }

    return await chamadoRepository.encerrarChamado(
        chamadoId,
        tecnicoId,
        observacaoFinal.trim()
    );
}

async function vincularEquipamento(chamadoId, equipamentoId, autorId) {
    if ([chamadoId, autorId].some(
        id => !Number.isInteger(id) || id <= 0
    )) {
        throw new Error('Identificador inválido.');
    }

    if (equipamentoId !== null &&
        (!Number.isInteger(equipamentoId) || equipamentoId <= 0)) {
        throw new Error('Equipamento inválido.');
    }

    return await chamadoRepository.vincularEquipamento(
        chamadoId,
        equipamentoId,
        autorId
    );
}

async function vincularRecorrencia(chamadoId, chamadoAnteriorId, autorId) {
    if ([chamadoId, autorId].some(
        id => !Number.isInteger(id) || id <= 0
    )) {
        throw new Error('Identificador inválido.');
    }

    if (chamadoAnteriorId !== null &&
        (!Number.isInteger(chamadoAnteriorId) || chamadoAnteriorId <= 0)) {
        throw new Error('Chamado anterior inválido.');
    }

    return await chamadoRepository.vincularRecorrencia(
        chamadoId,
        chamadoAnteriorId,
        autorId
    );
}

async function consultarDetalhesTecnicos(chamadoId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    return await chamadoRepository.consultarDetalhesTecnicos(chamadoId);
}

module.exports = {
    abrirChamado,
    listarMeusChamados,
    buscarMeuChamado,
    assumirChamado,
    listarChamadosDisponiveis,
    listarTodosChamados,
    atribuirPeloGestor,
    transferirChamado,
    devolverChamado,
    listarChamadosDoTecnico,
    iniciarAtendimento,
    aguardarRecurso,
    retomarAtendimento,
    registrarIntervencao,
    encerrarChamado,
    vincularEquipamento,
    vincularRecorrencia,
    consultarDetalhesTecnicos
};