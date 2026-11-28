const prisma = require('../config/prisma');

async function listarTodos() {
    return await prisma.usuario.findMany({
        select: {
            id: true,
            nomeCompleto: true,
            email: true,
            role: true
        },
        orderBy: {
            nomeCompleto: 'asc'
        }
    });
}

async function buscarPorEmail(email) {
    return await prisma.usuario.findUnique({
        where: { email }
    });
}

async function buscarPorId(id) {
    return await prisma.usuario.findUnique({
        where: { id }
    });
}

async function cadastrar(dados) {
    return await prisma.usuario.create({
        data: dados
    });
}

async function listarTecnicos() {
    return await prisma.usuario.findMany({
        where: { role: 'TECNICO' },
        select: {
            id: true,
            nomeCompleto: true
        },
        orderBy: { nomeCompleto: 'asc' }
    });
}

module.exports = {
    listarTodos,
    buscarPorEmail,
    cadastrar,
    buscarPorId,
    listarTecnicos
};