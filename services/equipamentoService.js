const equipamentoRepository = require('../repositories/equipamentoRepository');

async function cadastrarEquipamento(dados) {
    const { patrimonio, descricao, localizacao } = dados;

    if ([patrimonio, descricao, localizacao].some(
        campo => typeof campo !== 'string' || !campo.trim()
    )) {
        throw new Error('Todos os campos são obrigatórios.');
    }

    const existente = await equipamentoRepository.buscarPorPatrimonio(
        patrimonio.trim()
    );

    if (existente) {
        throw new Error('Já existe um equipamento com esse patrimônio.');
    }

    return await equipamentoRepository.cadastrar({
        patrimonio: patrimonio.trim(),
        descricao: descricao.trim(),
        localizacao: localizacao.trim()
    });
}

async function listarEquipamentos() {
    return await equipamentoRepository.listarTodos();
}

async function buscarEquipamento(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error('Equipamento inválido.');
    }

    return await equipamentoRepository.buscarPorId(id);
}

async function editarEquipamento(id, dados) {
    const equipamento = await buscarEquipamento(id);

    if (!equipamento) {
        throw new Error('Equipamento não encontrado.');
    }

    const { descricao, localizacao } = dados;

    if ([descricao, localizacao].some(
        campo => typeof campo !== 'string' || !campo.trim()
    )) {
        throw new Error('Todos os campos são obrigatórios.');
    }

    return await equipamentoRepository.atualizar(id, {
        descricao: descricao.trim(),
        localizacao: localizacao.trim()
    });
}

async function consultarHistorico(id) {
    if (!Number.isInteger(id) || id <= 0) {
        throw new Error('Equipamento inválido.');
    }

    return await equipamentoRepository.consultarHistorico(id);
}

module.exports = {
    cadastrarEquipamento,
    listarEquipamentos,
    buscarEquipamento,
    editarEquipamento,
    consultarHistorico
};