require('dotenv').config();

const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');

async function main() {
    const [nomeCompleto, email, role] = process.argv.slice(2);
    const senha = process.env.SENHA_USUARIO_INICIAL;

    const perfisPermitidos = ['GESTOR', 'TECNICO'];

    if (!nomeCompleto || !email || !role || !senha) {
        throw new Error('Informe nome, email, perfil e SENHA_USUARIO_INICIAL no ambiente.');
    }

    if (!perfisPermitidos.includes(role)) {
        throw new Error('Perfil inválido. Use GESTOR ou TECNICO.');
    }

    if (senha.length < 8) {
        throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }

    const usuarioExistente = await prisma.usuario.findUnique({
        where: { email }
    });

    if (usuarioExistente) {
        throw new Error('Já existe um usuário com esse email.');
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuario.create({
        data: {
            nomeCompleto,
            email,
            senha: senhaHash,
            role
        }
    });

    console.log(`Usuário ${usuario.nomeCompleto} criado com perfil ${usuario.role}.`);
}

main()
    .catch(erro => {
        console.error(erro.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });