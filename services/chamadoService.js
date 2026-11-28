const chamadoRepository = require('../repositories/chamadoRepository');
const usuarioRepository = require('../repositories/usuarioRepository');
const ausenciaRepository = require('../repositories/ausenciaRepository');
const intervencaoRepository = require('../repositories/intervencaoRepository');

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

function estaDentroDoExpediente(data) {
    const partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).formatToParts(data);

    const obter = (tipo) => partes.find(parte => parte.type === tipo).value;

    const dia = obter('weekday');
    const hora = Number(obter('hour'));
    const minuto = Number(obter('minute'));
    const horario = hora * 60 + minuto;

    const diaUtil = !['Sat', 'Sun'].includes(dia);

    return diaUtil && horario >= 480 && horario < 1080;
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

    const tempoDecorrido = Date.now() - chamado.criadoEm.getTime();
    const cincoMinutos = 5 * 60 * 1000;


    const abertoDuranteExpediente = estaDentroDoExpediente(chamado.criadoEm);
    const ausencia = await ausenciaRepository.buscarAusenciaNoPeriodo(chamado.criadoEm);

    if (abertoDuranteExpediente && !ausencia && tempoDecorrido < cincoMinutos) {
        throw new Error('Este chamado ainda está reservado para o Gestor.');
    }

    const resultado = await chamadoRepository.assumirChamado(chamadoId, tecnicoId);

    if (resultado.count === 0) {
        throw new Error('Este chamado já foi assumido por outro técnico.');
    }

    return await chamadoRepository.buscarPorId(chamadoId);
}

async function listarChamadosDisponiveis() {
    const chamados = await chamadoRepository.listarDisponiveis();

    return await Promise.all(chamados.map(async chamado => {
        const tempoDecorrido = Date.now() - chamado.criadoEm.getTime();
        const dentroDoExpediente = estaDentroDoExpediente(chamado.criadoEm);

        let liberado = !dentroDoExpediente || tempoDecorrido >= 5 * 60 * 1000;

        if (!liberado) {
            const ausencia = await ausenciaRepository.buscarAusenciaNoPeriodo(chamado.criadoEm);
            liberado = Boolean(ausencia);
        }

        return {
            ...chamado,
            liberado
        };
    }));
}

async function listarTodosChamados() {
    return await chamadoRepository.listarTodos();
}

async function atribuirPeloGestor(chamadoId, tecnicoId, gestorId) {
    if (!Number.isInteger(chamadoId) || chamadoId <= 0 ||
        !Number.isInteger(tecnicoId) || tecnicoId <= 0) {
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
        tecnicoId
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
        ['EM_ANDAMENTO', 'RETOMADO'],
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
        'RETOMADO'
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

async function encerrarChamado(chamadoId, tecnicoId, observacaoFinal, defeitoNaoReproduzido) {
    await validarTecnico(tecnicoId);

    if (!Number.isInteger(chamadoId) || chamadoId <= 0) {
        throw new Error('Chamado inválido.');
    }

    if (typeof observacaoFinal !== 'string' || observacaoFinal.trim().length < 100) {
        throw new Error('A observação final deve possuir pelo menos 100 caracteres.');
    }

    return await chamadoRepository.encerrarChamado(
        chamadoId,
        tecnicoId,
        observacaoFinal.trim(),
        defeitoNaoReproduzido === true
    );
}
async function vincularEquipamento(chamadoId, equipamentoId, autorId) {
    if ([chamadoId, equipamentoId, autorId].some(
        id => !Number.isInteger(id) || id <= 0
    )) {
        throw new Error('Identificador inválido.');
    }

    return await chamadoRepository.vincularEquipamento(
        chamadoId,
        equipamentoId,
        autorId
    );
}

async function vincularRecorrencia(chamadoId, chamadoAnteriorId, autorId) {
    if ([chamadoId, chamadoAnteriorId, autorId].some(
        id => !Number.isInteger(id) || id <= 0
    )) {
        throw new Error('Identificador inválido.');
    }

    return await chamadoRepository.vincularRecorrencia(
        chamadoId,
        chamadoAnteriorId,
        autorId
    );
}

module.exports = {
    abrirChamado,
    listarMeusChamados,
    buscarMeuChamado,
    estaDentroDoExpediente,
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
    vincularRecorrencia
};