const prisma = require('../config/prisma');

async function cadastrar(dados) {
    return await prisma.chamado.create({
        data: dados
    });
}

async function listarPorSolicitante(solicitanteId) {
    return await prisma.chamado.findMany({
        where: {
            solicitanteId
        },
        orderBy: {
            criadoEm: 'desc'
        }
    });
}

async function buscarPorId(id) {
    return await prisma.chamado.findUnique({
        where: { id }
    });
}

module.exports = {
    cadastrar,
    listarPorSolicitante,
    buscarPorId
};