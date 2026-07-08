# ClickBeard - API (Backend)

Este diretório contém o código-fonte da API RESTful do sistema de agendamento ClickBeard.

## Tecnologias Utilizadas

- **Node.js** com **TypeScript**
- **Express.js** para o roteamento e middlewares
- **Prisma ORM** para abstração e migrações do banco de dados
- **PostgreSQL** como banco de dados relacional
- **Vitest** para execução de testes unitários
- **JSON Web Token (JWT)** e **Bcrypt** para autenticação e segurança

## Configuração Local (Sem Docker)

Caso opte por executar o serviço backend de forma isolada do `docker-compose`, siga as instruções abaixo:

1. Instale as dependências do projeto:
   ```bash
   npm install
   ```

2. Configure as variáveis de ambiente baseando-se no arquivo existente (se aplicável), ou garanta que o serviço do PostgreSQL esteja rodando localmente, preenchendo a variável `DATABASE_URL` no arquivo `.env`. Exemplo:
   ```env
   DATABASE_URL="postgresql://usuario:senha@localhost:5432/clickbeard?schema=public"
   JWT_SECRET="chave_secreta"
   PORT=3333
   ```

3. Execute as migrações para criar as tabelas no banco de dados e faça a injeção inicial de dados (seeding):
   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

O servidor estará operando na porta configurada (padrão: 3333).

## Testes Unitários

O projeto possui uma suíte extensa de testes automatizados utilizando o Vitest. Os testes validam isoladamente os fluxos de criação de agendamento, restrições de horários e regras de cancelamento.

Para executar a suite de testes:
```bash
npm run test
```

## Build para Produção

Para compilar o código TypeScript em JavaScript na pasta `dist/`:
```bash
npm run build
```
O servidor de produção pode ser iniciado com:
```bash
npm run start
```
