const prisma = require('../config/prisma');

async function cadastrar(dados) {
    return await prisma.incidente.create({
        data: dados
    });
}

async function listarTodos() {
    return await prisma.incidente.findMany({
        include: {
            gestor: {
                select: {
                    nomeCompleto: true
                }
            },
            _count: {
                select: {
                    chamados: true
                }
            }
        },
        orderBy: {
            criadoEm: 'desc'
        }
    });
}

async function buscarPorId(id) {
    return await prisma.incidente.findUnique({
        where: { id },
        include: {
            gestor: {
                select: {
                    nomeCompleto: true
                }
            },
            chamados: {
                include: {
                    tecnico: {
                        select: {
                            nomeCompleto: true
                        }
                    }
                },
                orderBy: {
                    criadoEm: 'asc'
                }
            }
        }
    });
}

async function listarChamadosSemIncidente() {
    return await prisma.chamado.findMany({
        where: {
            incidenteId: null
        },
        orderBy: {
            criadoEm: 'desc'
        }
    });
}

async function vincularChamado(incidenteId, chamadoId, gestorId) {
    return await prisma.$transaction(async tx => {
        const incidente = await tx.incidente.findUnique({
            where: { id: incidenteId }
        });

        if (!incidente) {
            throw new Error('Incidente não encontrado.');
        }

        if (incidente.status !== 'ABERTO') {
            throw new Error('O incidente está encerrado.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                incidenteId: null
            },
            data: {
                incidenteId
            }
        });

        if (resultado.count !== 1) {
            throw new Error('Chamado inexistente ou já vinculado a um incidente.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'VINCULO_INCIDENTE',
                chamadoId,
                autorId: gestorId,
                observacao: `Chamado vinculado ao incidente #${incidenteId}`
            }
        });
    });
}

async function desvincularChamado(incidenteId, chamadoId, gestorId) {
    return await prisma.$transaction(async tx => {
        const incidente = await tx.incidente.findUnique({
            where: { id: incidenteId }
        });

        if (!incidente || incidente.status !== 'ABERTO') {
            throw new Error('Incidente inexistente ou encerrado.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                incidenteId
            },
            data: {
                incidenteId: null
            }
        });

        if (resultado.count !== 1) {
            throw new Error('O chamado não pertence a este incidente.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'DESVINCULO_INCIDENTE',
                chamadoId,
                autorId: gestorId,
                observacao: `Chamado desvinculado do incidente #${incidenteId}`
            }
        });
    });
}

async function encerrar(id) {
    const resultado = await prisma.incidente.updateMany({
        where: {
            id,
            status: 'ABERTO'
        },
        data: {
            status: 'ENCERRADO',
            encerradoEm: new Date()
        }
    });

    if (resultado.count !== 1) {
        throw new Error('Incidente inexistente ou já encerrado.');
    }
}

module.exports = {
    cadastrar,
    listarTodos,
    buscarPorId,
    listarChamadosSemIncidente,
    vincularChamado,
    desvincularChamado,
    encerrar
};