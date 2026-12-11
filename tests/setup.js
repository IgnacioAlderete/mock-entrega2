// Hooks globales: se cargan antes que cualquier test (ver .mocharc.json).
// Conectan mongoose a una base de TEST y la dejan limpia al terminar.
//
// Por defecto levantan un MongoDB en memoria (mongodb-memory-server), así que
// `npm test` funciona sin tener MongoDB instalado ni corriendo.
// Si USE_EXTERNAL_DB=true (lo hace el servicio "test" del docker-compose),
// se usa el MongoDB externo indicado en MONGODB_URI_TEST.
import mongoose from "mongoose"
import config from "../src/config/index.js"
import { clearCollections } from "./helpers/db.js"

let memoryServer = null

before(async function () {
    // La primera vez mongodb-memory-server descarga el binario de mongod: puede tardar.
    this.timeout(180000)

    // Seguro contra accidentes: estos tests borran colecciones enteras.
    if (config.nodeEnv !== "test") {
        throw new Error("Los tests tienen que correr con NODE_ENV=test. Usá `npm test`.")
    }

    let uri
    if (process.env.USE_EXTERNAL_DB === "true") {
        uri = process.env.MONGODB_URI_TEST || config.mongoUri
    } else {
        const { MongoMemoryServer } = await import("mongodb-memory-server")
        try {
            memoryServer = await MongoMemoryServer.create({
                // En Windows el primer arranque puede superar los 10 s por defecto.
                instance: { launchTimeout: 60000 }
            })
        } catch (error) {
            throw new Error(
                `No se pudo iniciar el MongoDB en memoria: ${error.message}\n` +
                `Alternativa: levantá un MongoDB propio y corré con USE_EXTERNAL_DB=true ` +
                `y MONGODB_URI_TEST=mongodb://localhost:27017/ejemplo_test`
            )
        }
        uri = memoryServer.getUri("test")
    }

    await mongoose.connect(uri)

    if (!/test/i.test(mongoose.connection.name)) {
        await mongoose.disconnect()
        if (memoryServer) await memoryServer.stop()
        throw new Error(
            `La base "${mongoose.connection.name}" no parece de testing. ` +
            `Cambiá MONGODB_URI_TEST para que el nombre incluya "test".`
        )
    }

    // Asegura que los índices (por ejemplo, email único) existan antes del primer test.
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()))
    await clearCollections()
})

after(async () => {
    // Si el before falló y nunca hubo conexión, no hay nada que limpiar.
    if (mongoose.connection.readyState === 1) {
        await clearCollections()
        await mongoose.disconnect()
    }
    if (memoryServer) await memoryServer.stop()
})