require('dotenv').config();

const prisma = require('../config/prisma');
const usuarioService = require('../services/usuarioService');

async function main() {
    const [nomeCompleto, email, role] = process.argv.slice(2);
    const senha = process.env.SENHA_USUARIO_INICIAL;

    if (!['GESTOR', 'TECNICO'].includes(role)) {
        throw new Error('Perfil inválido. Use GESTOR ou TECNICO.');
    }

    const usuario = await usuarioService.cadastrarUsuario({
        nomeCompleto,
        email,
        senha,
        role
    });

    console.log(
        `Usuário ${usuario.nomeCompleto} criado com perfil ${usuario.role}.`
    );
}

main()
    .catch(erro => {
        console.error(erro.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });