const prisma = require('../config/prisma');

async function corrigirClassificacao(chamadoId, novoTipo, autorId) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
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
            throw new Error('Acesso negado.');
        }

        if (chamado.tipo === novoTipo) {
            throw new Error('O chamado já possui essa classificação.');
        }

        const resultado = await tx.chamado.updateMany({
            where: {
                id: chamadoId,
                tipo: chamado.tipo,
                tecnicoId: chamado.tecnicoId
            },
            data: {
                tipo: novoTipo
            }
        });

        if (resultado.count !== 1) {
            throw new Error('O chamado foi alterado. Tente novamente.');
        }

        await tx.alteracaoChamado.create({
            data: {
                tipo: 'CORRECAO_CLASSIFICACAO',
                chamadoId,
                autorId,
                observacao: `Classificação anterior: ${chamado.tipo}. Nova classificação: ${novoTipo}.`
            }
        });
    });
}

async function consultarHistorico(chamadoId) {
    return await prisma.chamado.findUnique({
        where: {
            id: chamadoId
        },
        include: {
            solicitante: {
                select: {
                    nomeCompleto: true
                }
            },
            tecnico: {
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
                orderBy: [
                    { criadoEm: 'asc' },
                    { id: 'asc' }
                ]
            },
            alteracoes: {
                include: {
                    autor: {
                        select: {
                            nomeCompleto: true,
                            role: true
                        }
                    }
                },
                orderBy: [
                    { criadoEm: 'asc' },
                    { id: 'asc' }
                ]
            }
        }
    });
}

module.exports = {
    corrigirClassificacao,
    consultarHistorico
};