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

O projeto possui **54 testes automatizados** utilizando o Vitest, cobrindo todos os services. Os testes validam isoladamente:

- **Auth**: Registro, login, refresh (com token expirado), logout, alteração de senha, solicitação de recuperação de senha (forgotPassword) e redefinição de senha (resetPassword) com validação de token inválido, já utilizado e expirado.
- **Barbeiros**: Criação (com e sem criação de usuário vinculado), validação de e-mail duplicado, listagem (apenas ativos), atualização parcial com validação de especialidades, soft-delete com cancelamento de agendamentos futuros.
- **Agendamentos**: Criação com validação de horário (08:00–18:00, com testes de contorno), conflitos de cliente e barbeiro, cancelamento com regra de 2h de antecedência e permissões de admin.
- **Especialidades**: Criação, listagem (apenas ativas), atualização com prevenção de duplicidade e soft-delete com cancelamento de agendamentos futuros.

Para executar a suite de testes:
```bash
npm run test
```

Para executar em modo watch (desenvolvimento):
```bash
npm run test:watch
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
