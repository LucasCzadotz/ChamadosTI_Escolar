
const prisma = require('../config/prisma');

async function listarTodos() {
    return await prisma.usuario.findMany();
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

module.exports = {
    listarTodos,
    buscarPorEmail,
    cadastrar,
    buscarPorId
};
