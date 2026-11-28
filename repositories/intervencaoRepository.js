const prisma = require('../config/prisma');

async function cadastrar(chamadoId, tecnicoId, descricao) {
    return await prisma.$transaction(async tx => {
        const chamado = await tx.chamado.findUnique({
            where: { id: chamadoId }
        });

        if (!chamado || chamado.tecnicoId !== tecnicoId) {
            throw new Error('Chamado não encontrado ou sem permissão.');
        }

        if (!['EM_ANDAMENTO', 'RETOMADO'].includes(chamado.status)) {
            throw new Error('Estado incompatível com o registro de intervenção.');
        }

        return await tx.intervencao.create({
            data: {
                chamadoId,
                tecnicoId,
                descricao
            }
        });
    });
}

module.exports = {
    cadastrar
};