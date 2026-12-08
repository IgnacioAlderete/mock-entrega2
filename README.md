# ShipNow API

API backend para la gestión de envíos: alta, consulta, actualización y seguimiento (tracking) de envíos, administración de usuarios, carga de comprobantes y documentos, generación de datos simulados (mocks), documentación interactiva con Swagger y ejecución en contenedores con Docker.

Proyecto final integrador del curso de Backend.

---

## Tecnologías

- **Node.js** + **Express** (API REST)
- **MongoDB** + **Mongoose** (persistencia)
- **Winston** (logging centralizado)
- **Swagger** (`swagger-jsdoc` + `swagger-ui-express`) para la documentación
- **Multer** (carga de archivos)
- **Mocha**, **Chai** y **Supertest** (testing funcional)
- **Docker** y **Docker Compose** (entorno controlado)

---

## Arquitectura

El proyecto sigue una **arquitectura por capas**. Cada petición recorre siempre el mismo camino:

```
Route → Controller → Service → Repository → Model (MongoDB)
```

| Capa | Responsabilidad |
|------|-----------------|
| **Routes** | Define los endpoints y delega en el controller. Sin lógica de negocio ni acceso a base de datos. |
| **Controllers** | Reciben `req`/`res`, llaman al service y devuelven la respuesta HTTP. |
| **Services** | Contienen las reglas de negocio (validaciones de estado, cantidades, etc.). |
| **Repositories** | Único punto de acceso a MongoDB a través de los models. |
| **Models** | Schemas de Mongoose. |

Componentes transversales:

- **Middleware global de errores**: captura cualquier excepción y responde con un JSON estandarizado y el status code correspondiente.
- **Errores personalizados** del dominio: recurso no encontrado, datos inválidos, estado inválido, archivo requerido, tipo de archivo inválido y cantidad inválida de mocks.
- **Logger (Winston)**: niveles diferenciados, `error.log` para errores y `combined.log` para toda la actividad. La consola se usa solo en ambiente de desarrollo.
- **Módulo de mocks**: genera datos simulados consistentes con los modelos, usando las constantes del proyecto.
- **Configuración centralizada** de variables de entorno.

### Estructura del proyecto

> ⚠️ VERIFICAR: ajustá los nombres a tu estructura real.

```
shipnow/
├── src/
│   ├── config/          # variables de entorno, conexión a DB, swagger
│   ├── constants/       # estados, roles, etc.
│   ├── controllers/
│   ├── errors/          # errores personalizados
│   ├── middlewares/     # manejo global de errores, upload, etc.
│   ├── mocks/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/           # logger
│   ├── app.js
│   └── server.js
├── test/
├── uploads/             # archivos subidos (solo .gitkeep en el repo)
├── logs/                # generado en ejecución (no se versiona)
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Variables de entorno

Copiá `.env.example` a `.env` y completá los valores:

```bash
cp .env.example .env
```

En Windows (PowerShell): `Copy-Item .env.example .env`

> ⚠️ VERIFICAR: esta tabla debe coincidir exactamente con tu `.env.example`.

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `NODE_ENV` | Ambiente de ejecución (`development`, `test`, `production`) | `development` |
| `PORT` | Puerto en el que escucha la API | `8080` |
| `MONGO_URI` | URI de conexión a MongoDB | `mongodb://localhost:27017/shipnow` |
| `MONGO_URI_TEST` | URI de la base de datos de pruebas (independiente de la de desarrollo) | `mongodb://localhost:27017/shipnow_test` |
| `LOG_LEVEL` | Nivel mínimo de log | `info` |
| `MAX_FILE_SIZE` | Tamaño máximo de archivo subido (en bytes) | `5242880` |
| `UPLOADS_DIR` | Carpeta donde se guardan los archivos | `uploads` |

> Con Docker Compose, el host de MongoDB es el nombre del servicio (`mongo`), no `localhost`.

---

## Instalación y ejecución local

### Requisitos

- Node.js 18 o superior
- npm
- MongoDB corriendo localmente (o usar Docker, ver más abajo)

### Pasos

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd shipnow

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Iniciar la API
npm run dev      # desarrollo
npm start        # producción
```

> ⚠️ VERIFICAR: que los scripts `dev` y `start` existan en tu `package.json`.

La API queda disponible en `http://localhost:8080`.

---

## Ejecución con Docker

El proyecto incluye un `Dockerfile` multi-stage y un `docker-compose.yml` que levanta **la API y una instancia de MongoDB**. La API no inicia hasta que MongoDB pasa su healthcheck.

### Con Docker Compose (recomendado)

```bash
docker-compose up --build
```

Para correrlo en segundo plano:

```bash
docker-compose up --build -d
docker-compose ps            # verificar estado de los servicios
docker-compose logs -f api   # ver logs de la API
```

Para detener y eliminar los contenedores:

```bash
docker-compose down
```

> En versiones recientes de Docker el comando puede ser `docker compose` (sin guion).

### Solo la imagen de la API

```bash
docker build -t shipnow .
docker run -p 8080:8080 --env-file .env -e MONGO_URI=<URI_DE_MONGO_ACCESIBLE> shipnow
```

La API necesita una instancia de MongoDB accesible desde el contenedor. Dentro de un contenedor `localhost` no apunta a tu máquina; por eso se recomienda Docker Compose.

---

## Tests

Los tests funcionales usan **Mocha, Chai y Supertest** y una **base de datos de prueba independiente** (`MONGO_URI_TEST`).

```bash
npm test
```

Cobertura de los tests:

- Flujo principal: creación y actualización de un envío.
- Casos exitosos y de error de los endpoints principales (envíos, usuarios, tracking).
- Mocks (cantidades válidas e inválidas).
- Health check.
- Disponibilidad de Swagger.
- Carga de archivos (con archivo, sin archivo y tipo inválido).

---

## Documentación (Swagger)

Con la API en ejecución, la documentación interactiva está disponible en:

```
http://localhost:8080/api-docs
```

> ⚠️ VERIFICAR: la ruta exacta definida en tu `app.js`.

Desde allí se puede probar cada endpoint con el botón **Try it out**. La documentación incluye los schemas de Envío, Usuario, Error y respuesta exitosa.

---

## Endpoints principales

La referencia completa y actualizada está en Swagger. Resumen:

> ⚠️ VERIFICAR: reemplazá por tus rutas reales (prefijos incluidos).

| Recurso | Método | Ruta | Descripción |
|---------|--------|------|-------------|
| Health | GET | `/health` | Estado de la API y de la base de datos |
| Envíos | GET | `/envios` | Listar envíos |
| Envíos | GET | `/envios/:id` | Obtener un envío |
| Envíos | POST | `/envios` | Crear un envío |
| Envíos | PUT | `/envios/:id` | Actualizar un envío |
| Envíos | DELETE | `/envios/:id` | Eliminar un envío |
| Tracking | GET | `/envios/:id/tracking` | Seguimiento de un envío |
| Usuarios | GET / POST / PUT / DELETE | `/usuarios` | CRUD de usuarios |
| Archivos | POST | `/usuarios/:id/documentos` | Subir documento de un usuario |
| Archivos | POST | `/envios/:id/comprobante` | Subir comprobante de un envío |
| Mocks | POST | `/mocks/:cantidad` | Generar datos simulados |
| Logger | GET | `/logger` | Prueba de niveles de log |

### Formato de errores

Todos los errores se devuelven con la misma estructura JSON:

```json
{
  "status": "error",
  "error": {
    "name": "RouteNotFound",
    "code": 1,
    "message": "Ruta no encontrada",
    "details": {}
  }
}
```

---

## Carga de archivos (uploads)

- Se utiliza **Multer** para documentos asociados a usuarios y comprobantes asociados a envíos/entregas.
- Se valida el **tipo de archivo** (⚠️ VERIFICAR: por ejemplo PDF, JPG y PNG) y se aplica un **límite de tamaño** configurable con `MAX_FILE_SIZE`.
- Los **metadatos** del archivo (nombre original, nombre guardado, tipo, tamaño, ruta y recurso asociado) se guardan en MongoDB.
- Los archivos se almacenan en la carpeta `uploads/`, que **no se versiona**: el repositorio solo contiene `uploads/.gitkeep`.
- En Docker, la carpeta se monta como volumen para conservar los archivos entre reinicios.

---

## Logs

- Los logs se generan en la carpeta `logs/`:
  - `error.log`: solo errores.
  - `combined.log`: toda la actividad.
- La salida por consola solo está activa cuando `NODE_ENV=development`.
- Los archivos de log **no se suben al repositorio** (están en `.gitignore`).

---

## Notas de producción

- Variables de entorno centralizadas y documentadas en `.env.example`.
- Health check disponible para monitoreo.
- Límites de tamaño y tipo en la carga de archivos.
- Endpoints internos (mocks, logger) restringidos fuera de desarrollo. ⚠️ VERIFICAR: describí cómo lo resolviste.
- Listados con paginación para evitar respuestas demasiado grandes. ⚠️ VERIFICAR si lo implementaste.

---

## Autor

<TU NOMBRE> — Proyecto final, curso de Backend.