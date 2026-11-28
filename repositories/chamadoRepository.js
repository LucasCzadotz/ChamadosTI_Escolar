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
        include: {
            equipamento: true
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
            equipamento: true,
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
    return await prisma.$transaction(async tx => {
        const resultado = await tx.chamado.updateMany({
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

        if (resultado.count === 1) {
            await tx.alteracaoChamado.create({
                data: {
                    tipo: 'AUTOATRIBUICAO',
                    estadoAnterior: 'DISPONIVEL',
                    estadoNovo: 'ATRIBUIDO',
                    responsavelAnteriorId: null,
                    responsavelNovoId: tecnicoId,
                    chamadoId,
                    autorId: tecnicoId,
                    observacao: 'Chamado assumido pelo técnico.'
                }
            });
        }

        return resultado;
    });
}

async function listarTodos() {
    return await prisma.chamado.findMany({
        include: {
            equipamento: true,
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
        orderBy: [
            { criadoEm: 'asc' },
            { id: 'asc' }
        ]
    });
}

async function listarDisponiveis() {
    return await prisma.chamado.findMany({
        where: {
            status: 'DISPONIVEL',
            tecnicoId: null
        },
        include: {
            equipamento: true,
            solicitante: {
                select: {
                    nomeCompleto: true
                }
            }
        },
        orderBy: [
            { criadoEm: 'asc' },
            { id: 'asc' }
        ]
    });
}

async function atribuirPeloGestor(chamadoId, tecnicoId, gestorId) {
    return await prisma.$transaction(async tx => {
        const resultado = await tx.chamado.updateMany({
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

        if (resultado.count === 1) {
            await tx.alteracaoChamado.create({
                data: {
                    tipo: 'ATRIBUICAO',
                    estadoAnterior: 'DISPONIVEL',
                    estadoNovo: 'ATRIBUIDO',
                    responsavelAnteriorId: null,
                    responsavelNovoId: tecnicoId,
                    chamadoId,
                    autorId: gestorId,
                    observacao: 'Chamado atribuído pelo gestor.'
                }
            });
        }

        return resultado;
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
                motivoEspera: null,
                liberadoEm: new Date()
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
            equipamento: true,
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

async function vincularEquipamento(chamadoId, equipamentoId, autorId) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId },
            include: {
                equipamento: true
            }
        });

        const autor = await tx.usuario.findUnique({
            where: { id: autorId }
        });

        if (!chamado) {
            throw new Error('Chamado não encontrado.');
        }

        if (!autor || (
            autor.role !== 'GESTOR' &&
            !(autor.role === 'TECNICO' && chamado.tecnicoId === autorId)
        )) {
            throw new Error('Você não possui permissão para esta operação.');
        }

        if (chamado.equipamentoId === equipamentoId) {
            return chamado;
        }

        const recorrencias = await tx.chamado.count({
            where: {
                chamadoAnteriorId: chamadoId
            }
        });

        if (chamado.chamadoAnteriorId !== null || recorrencias > 0) {
            throw new Error('Não é possível alterar o equipamento de um chamado com vínculos de recorrência.');
        }

        const equipamento = await tx.equipamento.findUnique({
            where: { id: equipamentoId }
        });

        if (!equipamento) {
            throw new Error('Equipamento não encontrado.');
        }

        const resultado = await tx.chamado.update({
            where: { id: chamadoId },
            data: { equipamentoId }
        });

        const alteracao = chamado.equipamentoId !== null;

        await tx.alteracaoChamado.create({
            data: {
                tipo: alteracao
                    ? 'CORRECAO_EQUIPAMENTO'
                    : 'VINCULO_EQUIPAMENTO',
                chamadoId,
                autorId,
                observacao: alteracao
                    ? `Equipamento anterior: ${chamado.equipamento.patrimonio}. Novo equipamento: ${equipamento.patrimonio}.`
                    : `Equipamento vinculado: ${equipamento.patrimonio}`
            }
        });

        return resultado;
    });
}

async function vincularRecorrencia(chamadoId, chamadoAnteriorId, autorId) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        const anterior = await tx.chamado.findUnique({
            where: { id: chamadoAnteriorId }
        });

        const autor = await tx.usuario.findUnique({
            where: { id: autorId }
        });

        if (!chamado || !anterior) {
            throw new Error('Chamado não encontrado.');
        }

        if (!autor || (
            autor.role !== 'GESTOR' &&
            !(autor.role === 'TECNICO' && chamado.tecnicoId === autorId)
        )) {
            throw new Error('Você não possui permissão para esta operação.');
        }

        if (chamadoId === chamadoAnteriorId) {
            throw new Error('Um chamado não pode ser recorrência de si mesmo.');
        }

        if (!chamado.equipamentoId ||
            chamado.equipamentoId !== anterior.equipamentoId) {
            throw new Error('Os chamados devem pertencer ao mesmo equipamento.');
        }

        if (anterior.criadoEm >= chamado.criadoEm) {
            throw new Error('Selecione um chamado anterior ao atual.');
        }

        if (chamado.chamadoAnteriorId !== null) {
            throw new Error('O chamado já possui uma recorrência vinculada.');
        }

        const resultado = await tx.chamado.update({
            where: { id: chamadoId },
            data: { chamadoAnteriorId }
        });

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'VINCULO_RECORRENCIA',
                chamadoId,
                autorId,
                observacao: `Recorrência do chamado #${chamadoAnteriorId}`
            }
        });

        return resultado;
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
    encerrarChamado,
    vincularEquipamento,
    vincularRecorrencia
};