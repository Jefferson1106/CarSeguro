const { MongoClient } = require("mongodb");

let client = null;
let db = null;

async function connection() {
  if (db) return db;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Falta la variable de entorno MONGODB_URI (ver .env.example)");
  }

  const nuevoCliente = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await nuevoCliente.connect();
    const nuevaDb = nuevoCliente.db(process.env.MONGODB_DB || "my_car");
    await nuevaDb.command({ ping: 1 });
    client = nuevoCliente;
    db = nuevaDb;
  } catch (error) {
    await nuevoCliente.close();
    throw error;
  }

  return db;
}

// Para los repositorios (adaptadores) de Infraestructura de cada módulo
function getDb() {
  if (!db) throw new Error("MongoDB no está conectado: ejecute connection() primero");
  return db;
}

async function disconnect() {
  if (!client) return;
  const clienteActual = client;
  client = null;
  db = null;
  await clienteActual.close();
}

module.exports = { connection, disconnect, getDb };
