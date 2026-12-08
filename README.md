# Sistema de Gerenciamento de Chamados de TI Escolar

Sistema web desenvolvido para as disciplinas de Análise e Modelagem de Sistemas e Desenvolvimento Web 2 do curso de Tecnologia em Análise e Desenvolvimento de Sistemas do IFPR.

## Tecnologias utilizadas

- Node.js
- Express
- EJS
- Prisma ORM
- SQLite
- JWT
- bcrypt
- HTML e CSS

## Pré-requisitos

- Node.js 24
- NPM

## Instalação e execução

1. Abra o terminal na pasta raiz do projeto.

2. Instale as dependências:

   `npm ci`

3. Crie um arquivo `.env` na raiz do projeto, copiando o conteúdo do arquivo `.env.example`.

4. Gere o Prisma Client:

   `npx prisma generate --config prisma7.config.ts`

5. Configure o banco de dados:

   `npx prisma migrate deploy --config prisma7.config.ts`

6. Cadastre o gestor inicial:

   `node scripts/criarUsuario.js "Gestor" "gestor@teste.com" GESTOR`

7. Inicie a aplicação:

   `node app.js`

8. Acesse http://localhost:3000

## Acesso inicial

Considerando os valores do arquivo `.env.example`:

- E-mail: gestor@teste.com
- Senha: Gestor123

## Autor

Lucas Diego Czadotz 
TADS
IFPR Campus União da Vitória, 2026.
