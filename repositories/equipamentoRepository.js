const prisma = require('../config/prisma');

async function cadastrar(dados) {
    return await prisma.equipamento.create({
        data: dados
    });
}

async function buscarPorPatrimonio(patrimonio) {
    return await prisma.equipamento.findUnique({
        where: { patrimonio }
    });
}

async function buscarPorId(id) {
    return await prisma.equipamento.findUnique({
        where: { id }
    });
}

async function listarTodos() {
    return await prisma.equipamento.findMany({
        orderBy: {
            patrimonio: 'asc'
        }
    });
}

async function atualizar(id, dados) {
    return await prisma.equipamento.update({
        where: { id },
        data: dados
    });
}

async function consultarHistorico(id) {
    return await prisma.equipamento.findUnique({
        where: { id },
        include: {
            chamados: {
                orderBy: {
                    criadoEm: 'desc'
                }
            }
        }
    });
}

module.exports = {
    cadastrar,
    buscarPorPatrimonio,
    buscarPorId,
    listarTodos,
    atualizar,
    consultarHistorico
};