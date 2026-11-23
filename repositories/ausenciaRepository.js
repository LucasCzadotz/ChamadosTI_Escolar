
const prisma = require('../config/prisma');

async function buscarAusenciaNoPeriodo(data) {
    return await prisma.ausencia.findFirst({
        where: {
            inicio: {
                lte: data
            },
            fim: {
                gt: data
            },
            gestor: {
                role: 'GESTOR'
            }
        }
    });
}

async function buscarSobreposicao(gestorId, inicio, fim) {
    return await prisma.ausencia.findFirst({
        where: {
            gestorId,
            inicio: {
                lt: fim
            },
            fim: {
                gt: inicio
            }
        }
    });
}

async function cadastrar(dados) {
    return await prisma.ausencia.create({
        data: dados
    });
}

module.exports = {
    buscarAusenciaNoPeriodo,
    buscarSobreposicao,
    cadastrar
};
