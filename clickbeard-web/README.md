# ClickBeard - Frontend (Web)

Este diretório contém o código-fonte da interface de usuário (SPA) do sistema de agendamento ClickBeard.

## Tecnologias Utilizadas

- **React.js** com **TypeScript** para construção de interfaces componentizadas e tipadas.
- **Vite** para o ambiente de desenvolvimento acelerado e bundling.
- **Vanilla CSS (CSS Modules)** para estilização isolada e segura de cada componente, mantendo o escopo restrito e evitando colisões de classes.
- **React Router Dom** para gerenciamento de rotas e navegação.
- **Context API** para gerenciamento de estado global (Temas, Autenticação, Notificações, Modais).

## Configuração Local (Sem Docker)

Caso deseje operar o frontend de forma isolada, sem o uso do orquestrador Docker, siga o passo a passo:

1. Certifique-se de que o Backend (API) esteja em execução localmente.

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure o arquivo de variáveis de ambiente (`.env`), caso necessário, apontando a URL base da API. A aplicação, por padrão, está configurada para resolver chamadas locais direcionadas à API (ex: `http://localhost:3333/api`).

4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

O Vite iniciará o projeto, comumente disponível na porta 5173 (`http://localhost:5173`).

## Estrutura do Projeto

A arquitetura do frontend prioriza a separação de responsabilidades:
- `/src/components`: Componentes reutilizáveis (Botões, Modais, Toasts, Inputs).
- `/src/contexts`: Provedores de estado global (Tema, Usuário logado).
- `/src/pages`: Componentes de páginas que compõem as rotas do React Router.
- `/src/styles`: Arquivos globais de CSS, padronização de variáveis e reset.

## Build para Produção

Para gerar a versão otimizada da aplicação, voltada para deploy em servidores estáticos ou containers Nginx:
```bash
npm run build
```
Os artefatos compilados, minificados e prontos para produção serão alocados na pasta `dist/`.
