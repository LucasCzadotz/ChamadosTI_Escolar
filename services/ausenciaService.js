const ausenciaRepository = require('../repositories/ausenciaRepository');
const usuarioRepository = require('../repositories/usuarioRepository');

async function cadastrarAusencia(dados, gestorId) {
    const { inicio, fim } = dados;

    const gestor = await usuarioRepository.buscarPorId(gestorId);

    if (!gestor || gestor.role !== 'GESTOR') {
        throw new Error('Somente gestores podem cadastrar ausências.');
    }

    if (!inicio || !fim) {
        throw new Error('Informe o início e o fim da ausência.');
    }

    const dataInicio = new Date(inicio);
    const dataFim = new Date(fim);

    if (Number.isNaN(dataInicio.getTime()) || Number.isNaN(dataFim.getTime())) {
        throw new Error('Datas inválidas.');
    }

    if (dataInicio <= new Date()) {
        throw new Error('A ausência deve começar no futuro.');
    }

    if (dataFim <= dataInicio) {
        throw new Error('O fim deve ser posterior ao início.');
    }

    const sobreposicao = await ausenciaRepository.buscarSobreposicao(
        gestorId,
        dataInicio,
        dataFim
    );

    if (sobreposicao) {
        throw new Error('Já existe uma ausência cadastrada nesse período.');
    }

    return await ausenciaRepository.cadastrar({
        inicio: dataInicio,
        fim: dataFim,
        gestorId
    });
}

module.exports = {
    cadastrarAusencia
};