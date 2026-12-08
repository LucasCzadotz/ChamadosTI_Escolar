# Sistema de Chamados de TI Escolar

Sistema web para gerenciamento de chamados de suporte técnico em ambiente escolar, desenvolvido como projeto acadêmico das disciplinas de Análise e Modelagem de Sistemas e Desenvolvimento Web II do IFPR.

## Tecnologias utilizadas

- Node.js
- Express
- EJS
- Prisma ORM
- SQLite
- HTML, CSS e JavaScript

## Pré-requisitos

- Node.js 24;
- NPM;
- Python 3.12;
- Visual Studio com a carga de trabalho "Desenvolvimento para desktop com C++" (Windows);
- Aproximadamente 7 GB de espaço disponível em disco.

## Instalação e execução

### 1. Instalar as dependências

```bash
npm ci
```

### 2. Configurar as variáveis de ambiente

Crie uma cópia do arquivo `.env.example` com o nome `.env` na raiz do projeto.

### 3. Gerar o Prisma Client

```bash
npx prisma generate --config prisma7.config.ts
```

### 4. Configurar o banco de dados

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

### 5. Criar o usuário gestor

```bash
node scripts/criarUsuario.js "Gestor" "gestor@teste.com" GESTOR
```

Credenciais de acesso:

- E-mail: gestor@teste.com
- Senha: Gestor123

### 6. Iniciar o sistema

```bash
node app.js
```

Acesse: http://localhost:3000

## Observações

A instalação no Windows exige ferramentas adicionais de compilação devido à utilização de dependências nativas, como o `better-sqlite3`.

O espaço necessário é de aproximadamente 7 GB, considerando principalmente essas ferramentas. Pretendia-se buscar uma alternativa para simplificar a instalação e reduzir esse espaço, mas, devido ao prazo de entrega, manteve-se a configuração atual.

A instalação e a execução do sistema foram testadas a partir de uma cópia limpa do repositório.

## Autor

Lucas Diego Czadotz

Tecnologia em Análise e Desenvolvimento de Sistemas - IFPR