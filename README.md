# Asset Manager

Repositório do trabalho prático de **Desenvolvimento Web I**, Licenciatura em Informática da **Universidade da Maia (UMAIA)**, ano letivo 2026/27.

Desenvolvido pelo grupo **inf26dw1g32**: António Pereira, João Pinto, Luís Alves e Miguel Fernandes.

## Descrição do tema

O **Asset Manager** é uma API REST para gerir o inventário de equipamentos de uma organização (monitores, portáteis, telemóveis, headsets…): a que utilizador está atribuído cada equipamento, a que fornecedor foi comprado e que quantidades existem em stock.

A API foi desenvolvida com uma abordagem **design-first**: primeiro definimos o contrato da API no formato **OpenAPI 3.0** e, a partir dele, gerámos a estrutura do servidor **Node.js/Express** com o OpenAPI Generator. Os dados são guardados em **MySQL** e a aplicação corre em **Docker** (dois contentores: API + base de dados).

## Organização do repositório

| Pasta / ficheiro | Conteúdo |
|---|---|
| [`openapi.yaml`](openapi.yaml) | Documentação da API (OpenAPI 3.0) |
| [`express-server/`](express-server/) | Código-fonte da API (Node.js + Express) |
| [`mysql/`](mysql/) | Scripts da base de dados (`01-schema.sql`, `02-data.sql`) e Dockerfile da imagem MySQL |
| [`compose.yaml`](compose.yaml) | Configuração multi-contentor (Docker Compose) |
| [`.env.example`](.env.example) | Modelo das variáveis de ambiente |
| [`postman/`](postman/) | Collection e environment do Postman |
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

## $\color{red}{\textsf{FALTA: ATUALIZAR O OPENAPI.YAML COM FORNECEDOR E STOCK}}$

**O `openapi.yaml` ainda só descreve `User` e `Asset`. Os recursos `Fornecedor` e `Stock` (e o campo `FornecedorID` do Asset) já estão na collection do Postman, mas falta acrescentá-los ao OpenAPI, à base de dados e ao servidor.**

### Recursos

| Recurso | Campos | Descrição |
|---|---|---|
| **User** | `UserID`, `Nome`, `Email`, `Departamento` | Utilizadores da organização |
| **Fornecedor** | `FornecedorID`, `Nome`, `Morada`, `Contacto`, `NIF`, `Email` | Fornecedores dos equipamentos |
| **Asset** | `AssetID`, `Categoria`, `Marca`, `SN`, `Status`, `UserID`, `FornecedorID` | Equipamentos do inventário |
| **Stock** | `AssetID`, `QTD_Total`, `QTD_Usada`, `QTD_Disp` | Quantidades de cada equipamento |

**Relações:**

- **User 1:n Asset** — um utilizador pode ter vários assets; cada asset está atribuído, no máximo, a um utilizador.
- **Fornecedor 1:n Asset** — um fornecedor pode fornecer vários assets; cada asset vem de um fornecedor.
- **Asset 1:1 Stock** — cada asset tem, no máximo, um registo de stock.

### Endpoints

| Método | Caminho | Descrição | Respostas |
|---|---|---|---|
| `GET` | `/User` | Listar utilizadores | 200, 500 |
| `POST` | `/User` | Criar utilizador | 201, 400, 409, 500 |
| `GET` | `/User/{UserID}` | Obter um utilizador | 200, 400, 404, 500 |
| `PATCH` | `/User/{UserID}` | Alterar um utilizador | 200, 400, 404, 409, 500 |
| `GET` | `/User/{UserID}/assets` | Assets de um utilizador (User 1:n Asset) | 200, 400, 404, 500 |
| `GET` | `/fornecedor` | Listar fornecedores | 200, 500 |
| `POST` | `/fornecedor` | Criar fornecedor | 201, 400, 409, 500 |
| `GET` | `/fornecedor/{FornecedorID}` | Obter um fornecedor | 200, 400, 404, 500 |
| `PATCH` | `/fornecedor/{FornecedorID}` | Alterar um fornecedor | 200, 400, 404, 409, 500 |
| `DELETE` | `/fornecedor/{FornecedorID}` | Apagar um fornecedor | 204, 404, 409, 500 |
| `GET` | `/fornecedor/{FornecedorID}/assets` | Assets de um fornecedor (Fornecedor 1:n Asset) | 200, 400, 404, 500 |
| `GET` | `/asset` | Listar assets | 200, 500 |
| `POST` | `/asset` | Criar asset | 201, 400, 404, 409, 500 |
| `GET` | `/asset/{AssetID}` | Obter um asset | 200, 400, 404, 500 |
| `PATCH` | `/asset/{AssetID}` | Alterar um asset | 200, 400, 404, 409, 500 |
| `DELETE` | `/asset/{AssetID}` | Apagar um asset | 204, 400, 404, 500 |
| `GET` | `/stock` | Listar stock | 200, 500 |
| `POST` | `/stock` | Criar o stock de um asset | 201, 400, 404, 409, 500 |
| `GET` | `/stock/{AssetID}` | Obter o stock de um asset | 200, 400, 404, 500 |
| `PATCH` | `/stock/{AssetID}` | Alterar o stock de um asset | 200, 400, 404, 500 |
| `DELETE` | `/stock/{AssetID}` | Apagar o stock de um asset | 204, 400, 404, 500 |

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

A pasta [`postman/`](postman/) contém:

- [`asset-manager.postman_collection.json`](postman/asset-manager.postman_collection.json) — a collection, com 42 pedidos organizados por recurso, relações, casos de erro e limpeza;
- [`local.postman_environment.json`](postman/local.postman_environment.json) — o environment `local`, com a variável `baseUrl` (`http://localhost:8080`).

Para usar:

1. Arrancar a aplicação com `docker compose up -d`.
2. No Postman, **Import** → escolher os dois ficheiros.
3. Selecionar o environment **Asset Manager - local** (canto superior direito).
4. Correr a collection inteira no **Collection Runner**, pela ordem das pastas. Os pedidos guardam os IDs criados (`{{userId}}`, `{{fornecedorId}}`, `{{assetId}}`) e usam-nos nos pedidos seguintes. Cada pedido tem testes automáticos que verificam o código de resposta e o conteúdo.

## Imagens Docker

| Imagem | DockerHub |
|---|---|
| API (Node.js) | [inf26dw1g32/asset-manager-api](https://hub.docker.com/r/inf26dw1g32/asset-manager-api) |
| Base de dados (MySQL) | [inf26dw1g32/asset-manager-mysql](https://hub.docker.com/r/inf26dw1g32/asset-manager-mysql) |

## $\color{red}{\textsf{FALTA: PUSH FINAL DAS IMAGENS}}$

**Fazer `docker push` das duas imagens depois de o código e a base de dados estarem concluídos.**

## Galeria

## $\color{red}{\textsf{FALTA: PRINTS}}$

**Guardar os prints em `doc/images/` e substituir cada linha abaixo pela imagem.**

### $\color{red}{\textsf{FALTA PRINT: SWAGGER UI COM A LISTA DE ENDPOINTS}}$ (`swagger-ui.png`)

### $\color{red}{\textsf{FALTA PRINT: POST /USER COM RESPOSTA 201}}$ (`swagger-post.png`)

### $\color{red}{\textsf{FALTA PRINT: GET /USER/USERID/ASSETS - RELAÇÃO 1:N}}$ (`user-assets.png`)

### $\color{red}{\textsf{FALTA PRINT: POST /USER COM CAMPOS EM FALTA E RESPOSTA 400}}$ (`erro-400.png`)

### $\color{red}{\textsf{FALTA PRINT: COLLECTION RUNNER DO POSTMAN COM OS TESTES A PASSAR}}$ (`postman.png`)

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

- Capítulo 1: [Apresentação do projeto](doc/c1.md)
- Capítulo 2: [Recursos](doc/c2.md)
- Capítulo 3: [Produto](doc/c3.md)
- Capítulo 4: [Apresentação](doc/c4.md)
- Capítulo 5: [Utilização de Inteligência Artificial](doc/c5.md)

## Equipa

| Nome | Número |
|---|---|
| António Pereira | A022928 |
| João Pinto | A050079 |
| Luís Alves | A048579 |
| Miguel Fernandes | A050287 |
