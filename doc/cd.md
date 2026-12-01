# Asset Manager

Repositório do trabalho prático de **Desenvolvimento Web I**, Licenciatura em Informática da **Universidade da Maia (UMAIA)**, ano letivo 2026/27.

Desenvolvido pelo grupo **inf26dw1g32**: António Pereira, João Pinto, Luís Alves e Miguel Fernandes.

## Descrição do tema

O **Asset Manager** é uma API REST para gerir o inventário de equipamentos de uma organização (monitores, portáteis, telemóveis, headsets…) e saber a que utilizador está atribuído cada equipamento.

A API foi desenvolvida com uma abordagem **design-first**: primeiro definimos o contrato da API no formato **OpenAPI 3.0** e, a partir dele, gerámos a estrutura do servidor **Node.js/Express** com o OpenAPI Generator. Os dados são guardados em **MySQL** e a aplicação corre em **Docker** (dois contentores: API + base de dados).

## Organização do repositório

| Pasta / ficheiro | Conteúdo |
|---|---|
| [`openapi.yaml`](openapi.yaml) | Documentação da API (OpenAPI 3.0) |
| [`express-server/`](express-server/) | Código-fonte da API (Node.js + Express) |
| [`mysql/`](mysql/) | Scripts da base de dados (`01-schema.sql`, `02-data.sql`) e Dockerfile da imagem MySQL |
| [`compose.yaml`](compose.yaml) | Configuração multi-contentor (Docker Compose) |
| [`.env.example`](.env.example) | Modelo das variáveis de ambiente |
| `postman/` | Collection do Postman — $\color{red}{\textsf{FALTA CRIAR}}$ |
| `doc/` | Capítulos do relatório — $\color{red}{\textsf{FALTA CRIAR}}$ |

## Como executar

### Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (inclui o Docker Compose)

### Passos

1. Clonar o repositório:

   ```bash
   git clone https://github.com/inf26dw1g32/asset-manager.git
   cd asset-manager
   ```

2. Criar o ficheiro `.env` a partir do modelo e definir uma palavra-passe:

   ```bash
   cp .env.example .env
   ```

   ```env
   DB_PASSWORD=a_password_escolhida
   ```

3. Arrancar os contentores:

   ```bash
   docker compose up -d
   ```

   O MySQL arranca primeiro; a API só inicia quando a base de dados estiver pronta (*healthcheck*).

4. Abrir a documentação interativa (Swagger UI) no browser:

   **<http://localhost:8080/api-docs>**

Para parar: `docker compose down`. Para apagar também os dados: `docker compose down -v`.

## Documentação da API

A API está documentada no ficheiro [`openapi.yaml`](openapi.yaml), no formato **OpenAPI 3.0**. Com a aplicação a correr, a mesma documentação pode ser consultada e testada no **Swagger UI** em <http://localhost:8080/api-docs>.

### Recursos

| Recurso | Campos | Descrição |
|---|---|---|
| **User** | `UserID`, `Nome`, `Email`, `Departamento` | Utilizadores da organização |
| **Asset** | `AssetID`, `Categoria`, `Marca`, `SN`, `Status`, `UserID` | Equipamentos do inventário |

**Relação 1:n** — um utilizador pode ter vários assets; cada asset está atribuído, no máximo, a um utilizador (campo `UserID` do Asset).

### Endpoints

| Método | Caminho | Descrição | Respostas |
|---|---|---|---|
| `GET` | `/User` | Listar utilizadores | 200, 500 |
| `POST` | `/User` | Criar utilizador | 201, 400, 409, 500 |
| `GET` | `/User/{UserID}` | Obter um utilizador | 200, 400, 404, 500 |
| `PATCH` | `/User/{UserID}` | Alterar um utilizador | 200, 400, 404, 409, 500 |
| `GET` | `/User/{UserID}/assets` | Assets de um utilizador (relação 1:n) | 200, 400, 404, 500 |
| `GET` | `/asset` | Listar assets | 200, 500 |
| `POST` | `/asset` | Criar asset | 201, 400, 404, 409, 500 |
| `GET` | `/asset/{AssetID}` | Obter um asset | 200, 400, 404, 500 |
| `PATCH` | `/asset/{AssetID}` | Alterar um asset | 200, 400, 404, 409, 500 |
| `DELETE` | `/asset/{AssetID}` | Apagar um asset | 204, 400, 404, 500 |

### Exemplo de pedido

Criar um utilizador:

```http
POST /User
Content-Type: application/json

{
  "Nome": "Miguel Silva",
  "Email": "miguel.silva@gmail.com",
  "Departamento": "IT"
}
```

Resposta `201 Created`:

```json
{
  "UserID": 3,
  "Nome": "Miguel Silva",
  "Email": "miguel.silva@gmail.com",
  "Departamento": "IT"
}
```

Os erros são devolvidos em JSON, no formato:

```json
{ "message": "Ja existe um utilizador com este email." }
```

### Postman

## $\color{red}{\textsf{FALTA: COLLECTION DO POSTMAN}}$

**Exportar a collection do Postman para a pasta `postman/` e colocar aqui o link.**

Para a usar: no Postman, **Import** → escolher o ficheiro da collection.

## Imagens Docker

## $\color{red}{\textsf{FALTA: LINKS DO DOCKERHUB}}$

**Fazer `docker push` das duas imagens e colocar aqui os links dos repositórios públicos.**

| Imagem | DockerHub |
|---|---|
| API (Node.js) | $\color{red}{\textsf{FALTA LINK}}$ |
| Base de dados (MySQL) | $\color{red}{\textsf{FALTA LINK}}$ |

## Galeria

## $\color{red}{\textsf{FALTA: PRINTS}}$

**Guardar os prints em `doc/images/` e substituir cada linha abaixo pela imagem.**

### $\color{red}{\textsf{FALTA PRINT: SWAGGER UI COM A LISTA DE ENDPOINTS}}$ (`swagger-ui.png`)

### $\color{red}{\textsf{FALTA PRINT: POST /USER COM RESPOSTA 201}}$ (`swagger-post.png`)

### $\color{red}{\textsf{FALTA PRINT: GET /USER/USERID/ASSETS - RELAÇÃO 1:N}}$ (`user-assets.png`)

### $\color{red}{\textsf{FALTA PRINT: POST /USER COM CAMPOS EM FALTA E RESPOSTA 400}}$ (`erro-400.png`)

### $\color{red}{\textsf{FALTA PRINT: COLLECTION NO POSTMAN}}$ (`postman.png`)

### $\color{red}{\textsf{FALTA PRINT: DOCKER COMPOSE PS COM OS DOIS CONTENTORES A CORRER}}$ (`docker-compose-ps.png`)

## Tecnologias

- [OpenAPI 3.0](https://spec.openapis.org/oas/v3.0.3) — especificação da API
- [Swagger Editor](https://editor.swagger.io/) / [Swagger UI](https://swagger.io/tools/swagger-ui/) — edição e visualização da documentação
- [OpenAPI Generator](https://openapi-generator.tech/) — geração do servidor a partir do OpenAPI
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) — servidor aplicacional
- [MySQL 8.4](https://www.mysql.com/) — sistema de gestão de base de dados
- [Docker](https://www.docker.com/) + [Docker Compose](https://docs.docker.com/compose/) — contentorização
- [Postman](https://www.postman.com/) — testes da API

### Bibliotecas

- [express-openapi-validator](https://www.npmjs.com/package/express-openapi-validator) — valida os pedidos contra o `openapi.yaml`
- [mysql2](https://www.npmjs.com/package/mysql2) — ligação do Node.js ao MySQL

## Relatório

## $\color{red}{\textsf{FALTA: CAPÍTULOS DO RELATÓRIO}}$

**Criar os ficheiros em `doc/` e voltar a pôr os links.**

- Capítulo 1: Apresentação do projeto — $\color{red}{\textsf{FALTA}}$ `doc/c1.md`
- Capítulo 2: Recursos — $\color{red}{\textsf{FALTA}}$ `doc/c2.md`
- Capítulo 3: Produto — $\color{red}{\textsf{FALTA}}$ `doc/c3.md`
- Capítulo 4: Apresentação — $\color{red}{\textsf{FALTA}}$ `doc/c4.md`
- Utilização de Inteligência Artificial — $\color{red}{\textsf{FALTA}}$ `doc/ia.md`

## Equipa

| Nome | Número |
|---|---|
| António Pereira | A022928 |
| João Pinto | A050079 |
| Luís Alves | A048579 |
| Miguel Fernandes | A050287 |
