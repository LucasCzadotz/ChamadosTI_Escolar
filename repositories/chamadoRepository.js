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
        where: { id },
        include: {
            tecnico: {
                select: {
                    id: true,
                    nomeCompleto: true
                }
            },
            intervencoes: {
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

async function transferirChamado(chamadoId, tecnicoId, gestorId) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        if (!chamado || !chamado.tecnicoId || chamado.status === 'ENCERRADO') {
            throw new Error('Chamado indisponível para transferência.');
        }

        if (chamado.tecnicoId === tecnicoId) {
            throw new Error('Este técnico já é o responsável.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                tecnicoId: chamado.tecnicoId,
                status: chamado.status
            },
            data: {
                tecnicoId
            }
        });

        if (resultado.count === 0) {
            throw new Error('O chamado foi alterado por outro usuário.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'TRANSFERENCIA',
                estadoAnterior: chamado.status,
                estadoNovo: chamado.status,
                responsavelAnteriorId: chamado.tecnicoId,
                responsavelNovoId: tecnicoId,
                chamadoId,
                autorId: gestorId
            }
        });

        return await tx.chamado.findUnique({
            where: { id: chamadoId }
        });
    });
}

async function devolverChamado(chamadoId, gestorId) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        if (!chamado || !chamado.tecnicoId || chamado.status === 'ENCERRADO') {
            throw new Error('Chamado indisponível para devolução.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                tecnicoId: chamado.tecnicoId,
                status: chamado.status
            },
            data: {
                tecnicoId: null,
                status: 'DISPONIVEL',
                motivoEspera: null
            }
        });

        if (resultado.count === 0) {
            throw new Error('O chamado foi alterado por outro usuário.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'DEVOLUCAO',
                estadoAnterior: chamado.status,
                estadoNovo: 'DISPONIVEL',
                responsavelAnteriorId: chamado.tecnicoId,
                responsavelNovoId: null,
                chamadoId,
                autorId: gestorId
            }
        });

        return await tx.chamado.findUnique({
            where: { id: chamadoId }
        });
    });
}

async function listarPorTecnico(tecnicoId) {
    return await prisma.chamado.findMany({
        where: {
            tecnicoId
        },
        include: {
            solicitante: {
                select: {
                    nomeCompleto: true
                }
            },
            intervencoes: {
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
        },
        orderBy: {
            criadoEm: 'asc'
        }
    });
}

async function alterarEstado(chamadoId, tecnicoId, estadosPermitidos, novoEstado, motivo = null) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        if (!chamado || chamado.tecnicoId !== tecnicoId) {
            throw new Error('Chamado não encontrado ou sem permissão.');
        }

        if (!estadosPermitidos.includes(chamado.status)) {
            throw new Error('Estado incompatível com esta operação.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                tecnicoId,
                status: chamado.status
            },
            data: {
                status: novoEstado,
                motivoEspera: motivo
            }
        });

        if (resultado.count === 0) {
            throw new Error('O chamado foi alterado por outro usuário.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'MUDANCA_ESTADO',
                estadoAnterior: chamado.status,
                estadoNovo: novoEstado,
                responsavelAnteriorId: tecnicoId,
                responsavelNovoId: tecnicoId,
                observacao: motivo,
                chamadoId,
                autorId: tecnicoId
            }
        });

        return await tx.chamado.findUnique({
            where: { id: chamadoId }
        });
    });
}

async function encerrarChamado(chamadoId, tecnicoId, observacaoFinal, defeitoNaoReproduzido) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        if (!chamado || chamado.tecnicoId !== tecnicoId) {
            throw new Error('Chamado não encontrado ou sem permissão.');
        }

        if (!['EM_ANDAMENTO', 'RETOMADO'].includes(chamado.status)) {
            throw new Error('Estado incompatível com o encerramento.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                tecnicoId,
                status: chamado.status
            },
            data: {
                status: 'ENCERRADO',
                observacaoFinal,
                defeitoNaoReproduzido,
                encerradoEm: new Date(),
                motivoEspera: null
            }
        });

        if (resultado.count === 0) {
            throw new Error('O chamado foi alterado por outro usuário.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'ENCERRAMENTO',
                estadoAnterior: chamado.status,
                estadoNovo: 'ENCERRADO',
                responsavelAnteriorId: tecnicoId,
                responsavelNovoId: tecnicoId,
                chamadoId,
                autorId: tecnicoId
            }
        });

        return await tx.chamado.findUnique({
            where: { id: chamadoId }
        });
    });
}

module.exports = {
    cadastrar,
    listarPorSolicitante,
    buscarPorId,
    assumirChamado,
    listarTodos,
    listarDisponiveis,
    atribuirPeloGestor,
    transferirChamado,
    devolverChamado,
    listarPorTecnico,
    alterarEstado,
    encerrarChamado
};