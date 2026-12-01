# Asset Manager

Repositório do trabalho prático de **Desenvolvimento Web I** (1.º ano, 1.º semestre), Licenciatura em Informática da **Universidade da Maia (UMAIA)**, ano letivo 2026/27.

Desenvolvido pelo grupo **inf26dw1g32**: [@utilizador1](https://github.com/), [@utilizador2](https://github.com/), [@utilizador3](https://github.com/), [@utilizador4](https://github.com/).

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
| [`postman/`](postman/) | Collection do Postman *(a acrescentar)* |
| [`doc/`](doc/) | Capítulos do relatório |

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

A collection do Postman está em [`postman/`](postman/). Para a usar: no Postman, **Import** → escolher o ficheiro da collection.

## Imagens Docker

| Imagem | DockerHub |
|---|---|
| API (Node.js) | [inf26dw1g32/asset-manager-api](https://hub.docker.com/r/inf26dw1g32/asset-manager-api) |
| Base de dados (MySQL) | [inf26dw1g32/asset-manager-mysql](https://hub.docker.com/r/inf26dw1g32/asset-manager-mysql) |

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

- Capítulo 1: [Apresentação do projeto](doc/c1.md)
- Capítulo 2: [Recursos](doc/c2.md)
- Capítulo 3: [Produto](doc/c3.md)
- Capítulo 4: [Apresentação](doc/c4.md)
- [Utilização de Inteligência Artificial](doc/ia.md)

## Equipa

| Nome | Número | GitHub |
|---|---|---|
| Luís _(apelido)_ | A048579 | [@utilizador](https://github.com/) |
| João Pinto | A050079 | [@utilizador](https://github.com/) |
| Miguel Fernandes | A050287 | [@utilizador](https://github.com/) |
| _(nome)_ | A022928 | [@utilizador](https://github.com/) |
