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

async function assumirChamado(chamadoId, tecnicoId) {
    return await prisma.chamado.updateMany({
        where: {
            id: chamadoId,
            tecnicoId: null,
            status: 'DISPONIVEL'
        },
        data: {
            tecnicoId,
            status: 'ATRIBUIDO'
        }
    });
}

async function listarTodos() {
    return await prisma.chamado.findMany({
        include: {
            solicitante: {
                select: {
                    id: true,
                    nomeCompleto: true
                }
            },
            tecnico: {
                select: {
                    id: true,
                    nomeCompleto: true
                }
            }
        },
        orderBy: {
            criadoEm: 'asc'
        }
    });
}

async function listarDisponiveis() {
    return await prisma.chamado.findMany({
        where: {
            status: 'DISPONIVEL',
            tecnicoId: null
        },
        include: {
            solicitante: {
                select: {
                    nomeCompleto: true
                }
            }
        },
        orderBy: {
            criadoEm: 'asc'
        }
    });
}

async function atribuirPeloGestor(chamadoId, tecnicoId) {
    return await prisma.chamado.updateMany({
        where: {
            id: chamadoId,
            status: 'DISPONIVEL',
            tecnicoId: null
        },
        data: {
            tecnicoId,
            status: 'ATRIBUIDO'
        }
    });
}

module.exports = {
    cadastrar,
    listarPorSolicitante,
    buscarPorId,
    assumirChamado,
    listarTodos,
    listarDisponiveis,
    atribuirPeloGestor
};