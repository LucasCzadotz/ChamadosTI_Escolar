const incidenteRepository = require('../repositories/incidenteRepository');
const usuarioRepository = require('../repositories/usuarioRepository');

function validarIds(...ids) {
    if (ids.some(id => !Number.isInteger(id) || id <= 0)) {
        throw new Error('Identificador inválido.');
    }
}

async function validarGestor(gestorId) {
    validarIds(gestorId);

    const gestor = await usuarioRepository.buscarPorId(gestorId);

    if (!gestor || gestor.role !== 'GESTOR') {
        throw new Error('Operação exclusiva do gestor.');
    }
}

async function cadastrarIncidente(dados, gestorId) {
    await validarGestor(gestorId);

    const { titulo, descricao } = dados;

    if ([titulo, descricao].some(
        campo => typeof campo !== 'string' || !campo.trim()
    )) {
        throw new Error('Todos os campos são obrigatórios.');
    }

    return await incidenteRepository.cadastrar({
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        gestorId
    });
}

async function listarIncidentes() {
    return await incidenteRepository.listarTodos();
}

async function buscarIncidente(id) {
    validarIds(id);

    return await incidenteRepository.buscarPorId(id);
}

async function listarChamadosSemIncidente() {
    return await incidenteRepository.listarChamadosSemIncidente();
}

async function vincularChamado(incidenteId, chamadoId, gestorId) {
    validarIds(incidenteId, chamadoId);

    await validarGestor(gestorId);

    return await incidenteRepository.vincularChamado(
        incidenteId,
        chamadoId,
        gestorId
    );
}

async function desvincularChamado(incidenteId, chamadoId, gestorId) {
    validarIds(incidenteId, chamadoId);

    await validarGestor(gestorId);

    return await incidenteRepository.desvincularChamado(
        incidenteId,
        chamadoId,
        gestorId
    );
}

async function encerrarIncidente(id, gestorId) {
    validarIds(id);

    await validarGestor(gestorId);

    return await incidenteRepository.encerrar(id);
}

module.exports = {
    cadastrarIncidente,
    listarIncidentes,
    buscarIncidente,
    listarChamadosSemIncidente,
    vincularChamado,
    desvincularChamado,
    encerrarIncidente
};