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

## Credenciais de Acesso (Dados de Teste)

Para facilitar a validação dos requisitos e regras de negócio de cada perfil, os seguintes usuários são gerados automaticamente pelo script de seed:

- **Acesso Administrativo (Admin)**
  - E-mail: `admin@clickbeard.com`
  - Senha: `admin123`

- **Acesso de Cliente**
  - E-mail: `client@clickbeard.com`
  - Senha: `client123`

## Testes Unitários

O backend possui uma suite com 33 testes automatizados (Vitest). Eles validam de forma isolada as regras de negócio descritas no escopo do projeto, incluindo:
- Restrições de horário (limite de operação entre 08:00 e 18:00).
- Prevenção de conflito na agenda de barbeiros no mesmo horário.
- Consulta de disponibilidade real dos horários de cada barbeiro.
- Bloqueio de cancelamento de agendamento com menos de 2 horas de antecedência.
- Restrições de acesso a agendamentos alheios.

Para executar a suite de testes no ambiente Dockerizado, rode o seguinte comando:
```bash
docker exec -it clickbeard_backend npm run test
```

## Encerrando a Aplicação

Para interromper os serviços e remover os containers:
```bash
docker-compose down
```
