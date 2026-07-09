# ClickBeard

Sistema de agendamento desenvolvido para a barbearia ClickBeard, contemplando cadastro, login e marcação de horários entre clientes e barbeiros.

## Arquitetura e Tecnologias

- **Backend**: Node.js, TypeScript, Express, Prisma ORM, Vitest (para testes unitários).
- **Frontend**: React.js, TypeScript, Vite.
- **Banco de Dados**: PostgreSQL.
- **Infraestrutura**: Docker e Docker Compose.

## Pré-requisitos

- Docker (versão recomendada: 20.10+)
- Docker Compose (versão recomendada: 2.0+)

## Instruções de Execução

O projeto está configurado para ser executado integralmente via containers, dispensando a instalação de ferramentas de desenvolvimento (Node/NPM) no ambiente local.

1. Na raiz do projeto, inicie a infraestrutura em segundo plano:
   ```bash
   docker-compose up -d --build
   ```

2. Configure o banco de dados. Este passo deve ser executado apenas na primeira vez, para aplicar as tabelas (migrations) e inserir os dados iniciais de teste (seeding):
   ```bash
   docker exec -it clickbeard_backend sh -c "npx prisma migrate deploy && npx prisma db seed"
   ```
   *Nota: Caso o comando não funcione em linha única no seu terminal, entre no container via `docker exec -it clickbeard_backend sh` e execute `npx prisma migrate deploy` e em seguida `npx prisma db seed`.*

3. Acesse a aplicação:
   - **Frontend (Painel Web)**: http://localhost:5173
   - **Backend (API)**: http://localhost:3333/api

## Funcionalidades do Painel Admin

- **Gerenciamento de Barbeiros**: Cadastro (com criação de conta de acesso — e-mail e senha), remoção lógica (soft-delete) com cancelamento automático de agendamentos futuros. A edição de dados do barbeiro é feita pelo próprio barbeiro em seu painel.
- **Gerenciamento de Especialidades**: Cadastro, edição e remoção lógica (soft-delete) com cancelamento automático de agendamentos futuros.
- **Gerenciamento de Agendamentos**: Visualização de todos os agendamentos e cancelamento administrativo.
- **Dashboard**: Visão geral com agendamentos do dia e futuros.

## Funcionalidades do Painel do Barbeiro

- **Agendamentos**: Visualização dos próprios agendamentos confirmados, com opção de cancelamento.
- **Especialidades**: Gerenciamento autônomo das especialidades que oferece (adicionar/remover).
- **Configurações**: Alteração de senha própria.

## Funcionalidades do Painel do Cliente

- **Agendamento**: Criação de novos agendamentos com seleção de barbeiro, especialidade, data e horário.
- **Consulta**: Visualização e cancelamento dos próprios agendamentos (com regra de 2h de antecedência).
- **Configurações**: Alteração de senha própria.

## Credenciais de Acesso (Dados de Teste)

Para facilitar a validação dos requisitos e regras de negócio de cada perfil, os seguintes usuários são gerados automaticamente pelo script de seed:

- **Acesso Administrativo (Admin)**
  - E-mail: `admin@clickbeard.com`
  - Senha: `admin123`

- **Acesso de Cliente**
  - E-mail: `client@clickbeard.com`
  - Senha: `client123`

- **Acesso de Barbeiro**
  - E-mail: `ricardo@clickbeard.com` / `felipe@clickbeard.com` / `andre@clickbeard.com` / `lucas@clickbeard.com`
  - Senha: `barber123`

## Recuperação de Senha

O fluxo de "Esqueci minha senha" não envia e-mail real (ambiente de teste técnico). O link de recuperação é exibido no console do servidor backend. Para testar:

1. Acesse a tela de login e clique em "Esqueci minha senha"
2. Informe o e-mail do usuário
3. Verifique o console do backend — o link de recuperação será exibido em um box estilizado
4. Acesse o link no navegador e defina uma nova senha

O token de recuperação expira em 15 minutos e só pode ser utilizado uma vez.

## Testes Unitários

O backend possui uma suite com **54 testes automatizados** (Vitest). Eles validam de forma isolada as regras de negócio descritas no escopo do projeto, incluindo:
- Restrições de horário (limite de operação entre 08:00 e 18:00, com testes de contorno em 07:59, 08:00, 18:00 e 18:01).
- Prevenção de conflito na agenda de barbeiros e clientes no mesmo horário.
- Consulta de disponibilidade real dos horários de cada barbeiro.
- Bloqueio de cancelamento de agendamento com menos de 2 horas de antecedência.
- Restrições de acesso a agendamentos alheios.
- Remoção lógica (soft-delete) de barbeiros e especialidades com cancelamento automático de agendamentos futuros.
- Autogerenciamento de barbeiros: edição de especialidades (adicionar/remover) e alteração de senha pelo próprio barbeiro.
- Criação de barbeiro com usuário vinculado e validação de e-mail duplicado.
- Alteração de senha com validação de credenciais atuais.
- Fluxo de recuperação de senha: geração de token, persistência, expiração (15 min), uso único e redefinição de senha.
- Renovação de token com validação de expiração.
- Prevenção de duplicidade ao renomear especialidades.

Para executar a suite de testes no ambiente Dockerizado, rode o seguinte comando:
```bash
docker exec -it clickbeard_backend npm run test
```

## Encerrando a Aplicação

Para interromper os serviços e remover os containers:
```bash
docker-compose down
```
