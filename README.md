# Asset Manager

Repositório do trabalho prático de **Desenvolvimento Web I**, Licenciatura em Informática da **Universidade da Maia (UMAIA)**, ano letivo 2026/27.

Desenvolvido pelo grupo **inf26dw1g32**: António Pereira, João Pinto, Luís Alves e Miguel Fernandes.

## Descrição do tema

O **Asset Manager** é uma API REST para gerir o inventário de equipamentos de uma organização (monitores, portáteis, telemóveis, headsets…): a que utilizador está atribuído cada equipamento, de que fornecedor veio e se está disponível ou em uso.

A API foi desenvolvida com uma abordagem **design-first**: primeiro definimos o contrato da API no formato **OpenAPI 3.0** e, a partir dele, gerámos a estrutura do servidor **Node.js/Express** com o OpenAPI Generator. Os dados são guardados em **MySQL** e a aplicação corre em **Docker** (dois contentores: API + base de dados).

## Organização do repositório

| Pasta / ficheiro | Conteúdo |
|---|---|
| [`express-server/openapi.yaml`](express-server/openapi.yaml) | Documentação da API (OpenAPI 3.0), usada também pelo servidor e pelo Swagger UI |
| [`express-server/`](express-server/) | Código-fonte da API (Node.js + Express): `controllers/`, `services/`, `utils/` |
| [`express-server/mysql/`](express-server/mysql/) | Dockerfile da imagem MySQL, `01-schema.sql` (tabelas) e `02-data.sql` (30 registos por tabela) |
| [`express-server/prod/`](express-server/prod/) | `compose.yaml` que descarrega as imagens publicadas no DockerHub |
| [`express-server/dev/`](express-server/dev/) | `compose.yaml` que constrói as imagens a partir do código local |
| [`express-server/tests/`](express-server/tests/) | Testes automáticos da API (50 testes) |
| [`postman/`](postman/) | Collection e environment do Postman |
| [`doc/`](doc/) | Capítulos do relatório e apresentação |

## Como executar

### Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (inclui o Docker Compose)

### Com as imagens do DockerHub (recomendado)

```bash
git clone https://github.com/inf26dw1g32/asset-manager.git
cd asset-manager/express-server/prod
docker compose up -d
```

O Docker descarrega as imagens `inf26dw1g32/asset-manager-api` e `inf26dw1g32/asset-manager-mysql`. O MySQL arranca primeiro e a API só inicia quando a base de dados estiver pronta (*healthcheck*).

Abrir a documentação interativa (Swagger UI): **<http://localhost:8080/api-docs>**

Para parar: `docker compose down`. Para apagar também os dados: `docker compose down -v`.

### A partir do código local

```bash
cd asset-manager/express-server/dev
docker compose up -d --build
```

As variáveis de ambiente (palavra-passe da base de dados e versão das imagens) estão no ficheiro `.env` de cada pasta. São valores de demonstração, incluídos para facilitar a avaliação.

## Documentação da API

A API está documentada no ficheiro [`express-server/openapi.yaml`](express-server/openapi.yaml), no formato **OpenAPI 3.0**. O mesmo ficheiro é usado pelo servidor para validar os pedidos e para gerar o Swagger UI em <http://localhost:8080/api-docs>.

### Recursos

| Recurso | Campos | Descrição |
|---|---|---|
| **Utilizador** (`User`) | `userId`, `name`, `email`, `department` | Utilizadores da organização |
| **Fornecedor** (`Supplier`) | `supplierId`, `name`, `address`, `contact`, `email`, `vatNumber` | Fornecedores dos equipamentos |
| **Equipamento** (`Asset`) | `assetId`, `category`, `brand`, `serialNumber`, `status`, `userId`, `supplierId` | Equipamentos do inventário |
| **Stock** (`Stock`) | `assetId`, `quantityAvailable`, `quantityTotal`, `quantityInUse` | Disponibilidade de cada equipamento, gerida pela API |

Os nomes técnicos (caminhos, campos JSON e colunas da base de dados) estão em inglês, tal como foram definidos no código.

**Relações:**

- **Utilizador 1:n Equipamento** — um utilizador pode ter vários equipamentos; cada equipamento está atribuído, no máximo, a um utilizador.
- **Fornecedor 1:n Equipamento** — um fornecedor pode fornecer vários equipamentos; cada equipamento vem, no máximo, de um fornecedor.
- **Equipamento 1:1 Stock** — cada equipamento tem um registo de stock, criado e atualizado automaticamente.

### Endpoints

| Método | Caminho | Descrição | Respostas |
|---|---|---|---|
| `GET` | `/user` | Listar utilizadores | 200, 500 |
| `POST` | `/user` | Criar utilizador | 201, 400, 409, 500 |
| `GET` | `/user/{userId}` | Obter um utilizador | 200, 400, 404, 500 |
| `PATCH` | `/user/{userId}` | Alterar um utilizador | 200, 400, 404, 409, 500 |
| `GET` | `/user/{userId}/assets` | Equipamentos de um utilizador (Utilizador 1:n Equipamento) | 200, 400, 404, 500 |
| `GET` | `/supplier` | Listar fornecedores | 200, 500 |
| `POST` | `/supplier` | Criar fornecedor | 201, 400, 409, 500 |
| `GET` | `/supplier/{supplierId}` | Obter um fornecedor | 200, 400, 404, 500 |
| `PATCH` | `/supplier/{supplierId}` | Alterar um fornecedor | 200, 400, 404, 409, 500 |
| `DELETE` | `/supplier/{supplierId}` | Apagar um fornecedor | 204, 400, 404, 500 |
| `GET` | `/asset` | Listar equipamentos | 200, 500 |
| `POST` | `/asset` | Criar equipamento | 201, 400, 404, 409, 500 |
| `GET` | `/asset/{assetId}` | Obter um equipamento | 200, 400, 404, 500 |
| `PATCH` | `/asset/{assetId}` | Alterar, atribuir ou devolver um equipamento | 200, 400, 404, 409, 500 |
| `DELETE` | `/asset/{assetId}` | Apagar um equipamento | 204, 400, 404, 500 |
| `GET` | `/stock` | Listar o stock | 200, 500 |
| `GET` | `/stock/{assetId}` | Obter o stock de um equipamento | 200, 400, 404, 500 |

### Exemplo de pedido

Criar um utilizador:

```http
POST /user
Content-Type: application/json

{
  "name": "Ana Teste",
  "email": "ana.teste@example.com",
  "department": "IT"
}
```

Resposta `201 Created`:

```json
{
  "userId": 31,
  "name": "Ana Teste",
  "email": "ana.teste@example.com",
  "department": "IT"
}
```

Os erros são devolvidos em JSON, no formato:

```json
{ "message": "The email, VAT number or serial number already exists." }
```

### Postman

A pasta [`postman/`](postman/) contém:

- [`asset-manager.postman_collection.json`](postman/asset-manager.postman_collection.json) — a collection, com 40 pedidos e 108 testes, organizados por recurso, relações, casos de erro e limpeza;
- [`local.postman_environment.json`](postman/local.postman_environment.json) — o environment `local`, com a variável `baseUrl` (`http://localhost:8080`).

Para usar:

1. Arrancar a aplicação (ver [Como executar](#como-executar)).
2. No Postman, **Import** → escolher os dois ficheiros.
3. Selecionar o environment **Asset Manager - local** (canto superior direito).
4. Correr a collection inteira no **Collection Runner**, pela ordem das pastas. Os pedidos guardam os IDs criados (`{{userId}}`, `{{supplierId}}`, `{{assetId}}`) e usam-nos nos pedidos seguintes. A collection pode ser executada várias vezes seguidas.

### Testes automáticos

A pasta [`express-server/tests/`](express-server/tests/) tem 50 testes que exercitam o router, a validação, os controladores e os serviços, sem precisar de Docker (a ligação ao MySQL é simulada):

```bash
cd express-server
npm install
npm test
```

## Imagens Docker

| Imagem | DockerHub |
|---|---|
| API (Node.js) | [inf26dw1g32/asset-manager-api](https://hub.docker.com/r/inf26dw1g32/asset-manager-api) |
| Base de dados (MySQL) | [inf26dw1g32/asset-manager-mysql](https://hub.docker.com/r/inf26dw1g32/asset-manager-mysql) |

## Galeria

Capturas da aplicação a correr com as imagens do DockerHub (`express-server/prod`). Clicar numa imagem para a ver em tamanho real.

| | |
|:---:|:---:|
| <img src="doc/images/swagger-ui.png" width="380" alt="Swagger UI com os endpoints"> | <img src="doc/images/swagger-post.png" width="380" alt="POST /user com resposta 201"> |
| Documentação da API no Swagger UI | `POST /user` — utilizador criado (201) |
| <img src="doc/images/user-assets.png" width="380" alt="GET /user/1/assets"> | <img src="doc/images/erro-400.png" width="380" alt="POST /user sem campos obrigatórios, resposta 400"> |
| `GET /user/1/assets` — relação Utilizador 1:n Equipamento | Validação automática — campos em falta (400) |
| <img src="doc/images/postman.png" width="380" alt="Collection do Postman com os testes a passar"> | <img src="doc/images/docker-compose-ps.png" width="380" alt="docker compose ps com os dois contentores"> |
| Collection do Postman: 40 pedidos, 108 testes a passar | `docker compose ps`: API e MySQL (*healthy*) |

## Tecnologias

- [OpenAPI 3.0](https://spec.openapis.org/oas/v3.0.3) — especificação da API
- [Swagger Editor](https://editor.swagger.io/) / [Swagger UI](https://swagger.io/tools/swagger-ui/) — edição e visualização da documentação
- [OpenAPI Generator](https://openapi-generator.tech/) — geração do servidor a partir do OpenAPI
- [Node.js 24](https://nodejs.org/) + [Express](https://expressjs.com/) — servidor aplicacional
- [MySQL 8.4](https://www.mysql.com/) — sistema de gestão de base de dados
- [Docker](https://www.docker.com/) + [Docker Compose](https://docs.docker.com/compose/) — contentorização
- [Postman](https://www.postman.com/) — testes da API

### Bibliotecas

- [express-openapi-validator](https://www.npmjs.com/package/express-openapi-validator) — valida os pedidos contra o `openapi.yaml`
- [mysql2](https://www.npmjs.com/package/mysql2) — ligação do Node.js ao MySQL
- [swagger-ui-express](https://www.npmjs.com/package/swagger-ui-express) — serve o Swagger UI em `/api-docs`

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
