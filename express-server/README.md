# Asset Manager API

Node.js 24 / Express API with MySQL 8.4 and OpenAPI 3.0.

## Current status

User, Asset, Supplier and Stock operations use MySQL. The database image includes
all four tables and exactly 30 Portuguese demo records in each table on a fresh
initialization. Existing database volumes retain subsequent CRUD changes.

Each asset has a unique serial number and represents one physical unit. Its
stock row is created automatically and updated in the same transaction when the
asset is assigned or unassigned. Deleting an asset also deletes its stock row.
Deleting a supplier retains the assets and sets their supplierId to null.
Stock has read operations only, as specified by the OpenAPI contract.

## Layout

- `openapi.yaml`: one contract used by both Swagger UI and the API.
- `controllers/`: one controller file per operation, plus the shared Controller.js.
- `services/`: one service file per operation; Service.js contains response helpers.
- `utils/`: MySQL connection, record helpers and validation.
- `mysql/`: database Dockerfile, schema and seed data.
- `tests/`: regression tests for the existing database operations.
- `docs/`: the original course requirement PDFs.
- `Dockerfile`: API image definition.
- `dev/compose.yaml`: builds images from local source.
- `prod/compose.yaml`: pulls prebuilt images from Docker Hub; no build contexts or source mounts.
- `.env` and `.env.example`: local environment and its shareable template.

## Naming

Each OpenAPI operation has its own tag, controller and service. For example,
`createUser` uses tag `CreateUser`, `CreateUserController.js` and
`CreateUserService.js`. The implemented functions remain lowerCamelCase and the
function bodies retain their database logic. Swagger groups operations by these
tags, matching the generated structure with one operation per file.

Methods use English lowerCamelCase: `getAllUsers`, `getUserById`, `createUser`,
`updateUser`, `getAllAssets`, `getAssetById`, `createAsset`, `updateAsset`,
`deleteAsset`, `getUserAssets`, `getAllSuppliers`, `getSupplierById`,
`createSupplier`, `updateSupplier`, `deleteSupplier`, `getAllStock` and
`getStockByAssetId`.

JSON properties, path parameters and SQL columns share the same English names:

| Previous name | Current name |
| --- | --- |
| UserID | userId |
| AssetID | assetId |
| Nome | name |
| Email | email |
| Departamento | department |
| Categoria | category |
| Marca | brand |
| SN | serialNumber |
| Status | status |

Schema and class names such as `User`, `Asset` and `Controller` use PascalCase.
Names of people and the development team's contact information are retained.

## Run with Docker

There are two independent Compose files. Run the commands inside the appropriate
folder so Docker Compose reads that folder's `.env` automatically.
The root `.env` remains available for running Node directly with `npm start`.
The `dev/.env` and `prod/.env` files contain the demonstration password
`12345678` and are intentionally included in Git for the course delivery.
The root `.env` remains local. Environment files are excluded from the API image.

### Development: build from local source

From `express-server/dev`, copy `.env.example` to `.env` if needed and set
`DB_PASSWORD`. The included `dev/.env` uses the demonstration password `12345678`.

```powershell
docker compose up -d --build
```

Compose builds the API from the parent application folder and MySQL from
`../mysql`. Both Dockerfiles install everything required in their images.
There are no host source mounts: rebuild the API image after changing the code.
To build only one image:

```powershell
docker compose build api
docker compose build mysql
```

The local image names are `asset-manager-api:1.0` and
`asset-manager-mysql:1.0`. Set `IMAGE_TAG` to use another tag.
The Compose project remains `dw1`, and the existing MySQL volume remains
`asset-manager-initial-data`, preserving the development database.

### Production: run prebuilt Docker Hub images

Deliver the `prod` folder. No application source or Dockerfiles are needed on
the receiving computer. Docker with Compose must be installed and running.

The delivered `prod/.env` is already configured with password `12345678`,
namespace `inf26dw1g32` and tag `1.0`. No configuration edit is needed.
If `.env` is missing, copy `.env.example` to `.env`.

From `express-server/prod`, run:

```powershell
docker compose up -d
```

Production always pulls these images and never builds locally:

- `${DOCKERHUB_NAMESPACE}/asset-manager-api:${IMAGE_TAG}`
- `${DOCKERHUB_NAMESPACE}/asset-manager-mysql:${IMAGE_TAG}`

Use the Docker Hub username or organization name as the namespace. Public images
can be pulled without the source repository; private images require `docker login`
with access. Version 1.0 is the default when `IMAGE_TAG` is omitted.

Production uses project `dw1-prod` and volume `asset-manager-prod-data`, separate
from the development database. The MySQL image includes the schema and sample
data. Initialization scripts run only for an empty volume; image updates do not
migrate existing data. Changing DB_PASSWORD in `.env` does not change the password
of an existing MySQL volume. The image includes all four tables and their initial demo data.

Both environments expose the API on http://localhost:8080/api-docs and MySQL on
local port 3306. Use one environment at a time on the same machine with these
port settings. Stop a local `npm start` server before starting the API container.

### Publish an image version

After building both images in `dev`, tag and push them with the same namespace
and version configured in `prod/.env`. Commands for the project Docker Hub account:

```powershell
docker login
docker tag asset-manager-api:1.0 inf26dw1g32/asset-manager-api:1.0
docker tag asset-manager-mysql:1.0 inf26dw1g32/asset-manager-mysql:1.0
docker push inf26dw1g32/asset-manager-api:1.0
docker push inf26dw1g32/asset-manager-mysql:1.0
```

Publishing is a separate step: creating these Compose files does not upload
images to Docker Hub.

## Endpoints

| Method | Path | Operation |
| --- | --- | --- |
| GET | /user | getAllUsers |
| GET | /user/{userId} | getUserById |
| POST | /user | createUser |
| PATCH | /user/{userId} | updateUser |
| GET | /user/{userId}/assets | getUserAssets |
| GET | /asset | getAllAssets |
| GET | /asset/{assetId} | getAssetById |
| POST | /asset | createAsset |
| PATCH | /asset/{assetId} | updateAsset |
| DELETE | /asset/{assetId} | deleteAsset |
| GET | /stock | getAllStock |
| GET | /stock/{assetId} | getStockByAssetId |
| GET | /supplier | getAllSuppliers |
| GET | /supplier/{supplierId} | getSupplierById |
| POST | /supplier | createSupplier |
| PATCH | /supplier/{supplierId} | updateSupplier |
| DELETE | /supplier/{supplierId} | deleteSupplier |

The only OpenAPI contract is `express-server/openapi.yaml`. Both Swagger UI and the running API use it. It includes the controller mappings generated from the new API definition.

IDs are generated by MySQL and must not be sent in create or update bodies.
The API supports positive integer IDs up to JavaScript's safe integer limit
(9007199254740991), within the OpenAPI int64 range.
PATCH accepts only the supplied editable fields and rejects empty objects.

Create a user:

```json
{
  "name": "Ana Silva",
  "email": "ana@example.com",
  "department": "IT"
}
```

Create an available asset:

```json
{
  "category": "Laptop",
  "brand": "Dell",
  "serialNumber": "DELL-001",
  "status": false,
  "userId": null,
  "supplierId": 1
}
```

Allowed categories: `Monitor`, `Mouse`, `Keyboard`, `Laptop`, `Desktop`,
`MobilePhone`, `Headset`, `Backpack`.

To assign an existing asset, PATCH `/asset/{assetId}` with both fields:

```json
{ "status": true, "userId": 1 }
```

To unassign it:

```json
{ "status": false, "userId": null }
```

Successful creates return 201, reads and updates return 200, and deletion returns
204 with no body. Invalid input returns 400, missing records 404, duplicate email,
VAT number or serial number 409, and unexpected database failures 500. Errors contain a
`message` property. A known user with no assets returns an empty list.

## Local development and tests

From `express-server`, run `npm ci`, then `npm test`.
The tests exercise the Express router, OpenAPI request/response validation,
controllers and services in process. The MySQL connection is simulated; these
tests do not verify execution against a real MySQL server.

To run without Docker, create and seed the database using `mysql/01-schema.sql` and
`mysql/02-data.sql`. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME`
in the process environment, then run `npm start` in `express-server`.
`npm start` loads the local `.env` file when present. Each Compose environment reads its own `.env` in `dev` or `prod`.
Do not regenerate the server over the edited services: regeneration can replace
the implemented database operations with generated stubs.
