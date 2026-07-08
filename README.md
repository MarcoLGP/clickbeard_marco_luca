# ClickBeard - Agendamento Premium

Este projeto consiste em uma plataforma de agendamento online (Frontend + Backend + Banco de Dados) estruturada em microsserviços rodando via Docker.

## Requisitos de Sistema
- **Node.js**: `v24.x` ou superior (caso deseje rodar localmente sem Docker).
- **Docker** e **Docker Compose**: Para orquestração e execução simplificada.

## 🚀 Como rodar o projeto (Recomendado)

O projeto já está 100% configurado para subir através do Docker Compose. Todos os serviços se conectam automaticamente.

1.  Abra o terminal nesta pasta (raiz do projeto).
2.  Execute o comando para fazer o build e subir todos os containers em segundo plano:
    ```bash
    docker-compose up -d --build
    ```
3.  (Apenas na primeira vez) Configure o banco de dados e crie os usuários de teste:
    ```bash
    docker exec -it clickbeard_backend sh
    npx prisma migrate dev --name init
    npx prisma db seed
    exit
    ```

### Acessando a Aplicação
- **Frontend (Painel Web):** [http://localhost:5173](http://localhost:5173)
- **Backend (API):** `http://localhost:3333/api`

### Usuários de Teste (Mockados)
Você pode usar os seguintes usuários já integrados na tela de Login:
- **Cliente:** `client@clickbeard.com` (Senha: `client123`)
- **Admin:** `admin@clickbeard.com` (Senha: `admin123`)

## Como parar o projeto
Para desligar todos os serviços:
```bash
docker-compose down
```
