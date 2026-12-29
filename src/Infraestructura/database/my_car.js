// Mi Auto al Día · Base de datos MongoDB (5.0 o superior)
// Ejecutar sobre una base vacía:
//   mongosh "mongodb://localhost:27017/mi_auto_al_dia" mi_auto_al_dia_mongo.js

const entero = ["int", "long"];

// Referencia a catalogos: el prefijo del código indica el grupo y la base lo comprueba
const refCatalogo = (grupo) => ({ bsonType: "string", pattern: `^${grupo}_[a-z0-9_]+$` });

// Comprueba que un arreglo no repita la pareja componente + acción
const sinParejasRepetidas = (campo) => ({
  $expr: {
    $eq: [
      { $size: { $ifNull: [`$${campo}`, []] } },
      { $size: { $setUnion: [
        { $map: { input: { $ifNull: [`$${campo}`, []] }, as: "x",
                  in: { c: "$$x.id_componente", a: "$$x.id_accion" } } },
        []
      ] } }
    ]
  }
});

// ---------- 1. catalogos (roles, componentes, acciones, estados y tipos) ----------
db.createCollection("catalogos", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["_id", "nombre", "activo"],
    properties: {
      _id:    { bsonType: "string",
                pattern: "^(rol|componente|accion|estado|tipo)_[a-z0-9_]+$" },
      nombre: { bsonType: "string", minLength: 1 },
      activo: { bsonType: "bool" }
    }
  } }
});
db.catalogos.createIndex({ nombre: 1 }, { unique: true });

// ---------- 2. usuarios ----------
db.createCollection("usuarios", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["nombre", "correo", "id_rol", "hash_clave", "creado_en"],
    properties: {
      nombre:     { bsonType: "string", minLength: 1 },
      correo:     { bsonType: "string", pattern: "^[^@\\s]+@[^@\\s]+$" },
      id_rol:     refCatalogo("rol"),                      // -> catalogos
      hash_clave: { bsonType: "string", minLength: 1 },
      creado_en:  { bsonType: "date" }
    }
  } }
});
// Correo único sin distinguir mayúsculas
db.usuarios.createIndex({ correo: 1 },
  { unique: true, collation: { locale: "es", strength: 2 } });

// ---------- 3. vehiculos (planes de mantenimiento embebidos) ----------
db.createCollection("vehiculos", {
  validator: { $and: [
    { $jsonSchema: {
      bsonType: "object",
      required: ["id_propietario", "placa", "marca", "modelo", "anio",
                 "archivado", "planes", "creado_en"],
      properties: {
        id_propietario: { bsonType: "objectId" },          // -> usuarios
        placa:     { bsonType: "string", pattern: "^[A-Z0-9-]{3,10}$" },
        numero_chasis: { bsonType: "string", minLength: 1 }, // opcional
        marca:     { bsonType: "string", minLength: 1 },
        modelo:    { bsonType: "string", minLength: 1 },
        anio:      { bsonType: entero, minimum: 1900, maximum: 2100 },
        archivado: { bsonType: "bool" },
        creado_en: { bsonType: "date" },
        planes: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["id_componente", "id_accion", "intervalo_km"],
            properties: {
              id_componente: refCatalogo("componente"),    // -> catalogos
              id_accion:     refCatalogo("accion"),
              intervalo_km:  { bsonType: entero, minimum: 1 },
              referencia:    { bsonType: "string" }        // manual o plan de servicio
            }
          }
        }
      }
    } },
    sinParejasRepetidas("planes")   // un plan por componente y acción
  ] }
});
db.vehiculos.createIndex({ placa: 1 }, { unique: true });
db.vehiculos.createIndex({ numero_chasis: 1 },
  { unique: true, partialFilterExpression: { numero_chasis: { $exists: true } } });
db.vehiculos.createIndex({ id_propietario: 1 });

// ---------- 4. visitas_taller (servicios y correcciones embebidos) ----------
db.createCollection("visitas_taller", {
  validator: { $and: [
    { $jsonSchema: {
      bsonType: "object",
      required: ["id_vehiculo", "id_autor", "fecha", "id_estado", "servicios"],
      properties: {
        id_vehiculo: { bsonType: "objectId" },             // -> vehiculos
        id_autor:    { bsonType: "objectId" },             // -> usuarios
        fecha:       { bsonType: "date" },
        km:          { bsonType: entero, minimum: 0 },     // opcional
        id_estado:   refCatalogo("estado"),                // -> catalogos
        clave_confirmacion: { bsonType: "string", minLength: 1 },
        confirmada_en:      { bsonType: "date" },
        servicios: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["id_componente", "id_accion"],
            properties: {
              id_componente: refCatalogo("componente"),    // -> catalogos
              id_accion:     refCatalogo("accion"),
              descripcion:   { bsonType: "string" }
            }
          }
        },
        // RF-03: rastro de cada cambio hecho a una visita confirmada (opcional)
        correcciones: {
          bsonType: "array",
          items: {
            bsonType: "object",
            required: ["id_usuario", "fecha", "valor_anterior", "valor_nuevo"],
            properties: {
              id_usuario:     { bsonType: "objectId" },    // -> usuarios (quién corrigió)
              fecha:          { bsonType: "date" },
              valor_anterior: { bsonType: "object" },      // solo los campos que cambiaron
              valor_nuevo:    { bsonType: "object" },
              motivo:         { bsonType: "string" }
            }
          }
        }
      },
      // Una visita confirmada exige clave, fecha de confirmación y al menos un servicio
      oneOf: [
        { properties: { id_estado: { enum: ["estado_borrador"] } },
          not: { required: ["confirmada_en"] } },
        { properties: { id_estado: { enum: ["estado_confirmada"] },
                        servicios: { minItems: 1 } },
          required: ["clave_confirmacion", "confirmada_en"] }
      ]
    } },
    sinParejasRepetidas("servicios")
  ] }
});
db.visitas_taller.createIndex({ id_vehiculo: 1, fecha: -1 });
db.visitas_taller.createIndex({ clave_confirmacion: 1 },
  { unique: true, partialFilterExpression: { clave_confirmacion: { $exists: true } } });

// ---------- 5. lecturas_kilometraje ----------
db.createCollection("lecturas_kilometraje", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["id_vehiculo", "fecha", "km", "origen"],
    properties: {
      id_vehiculo: { bsonType: "objectId" },               // -> vehiculos
      id_visita:   { bsonType: "objectId" },               // -> visitas_taller, si nació de una
      fecha:       { bsonType: "date" },
      km:          { bsonType: entero, minimum: 0 },
      origen:      { bsonType: "objectId" }                // -> usuarios (persona con la sesión iniciada)
    }
  } }
});
db.lecturas_kilometraje.createIndex({ id_vehiculo: 1, fecha: -1 }, { unique: true });
db.lecturas_kilometraje.createIndex({ id_visita: 1 },
  { unique: true, partialFilterExpression: { id_visita: { $exists: true } } });

// ---------- 6. eventos_mantenimiento (tipo y costo de cada mantenimiento) ----------
db.createCollection("eventos_mantenimiento", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["id_tipo", "id_vehiculo", "id_actor", "fecha", "costo"],
    properties: {
      id_tipo:     refCatalogo("tipo"),                    // -> catalogos (correctivo o preventivo)
      id_vehiculo: { bsonType: "objectId" },               // -> vehiculos
      id_visita:   { bsonType: "objectId" },               // -> visitas_taller
      id_lectura:  { bsonType: "objectId" },               // -> lecturas_kilometraje
      id_actor:    { bsonType: "objectId" },               // -> usuarios
      fecha:       { bsonType: "date" },
      costo:       { bsonType: "decimal", minimum: 0 },    // Decimal128, evita errores de centavos
      motivo:      { bsonType: "string" }
    }
  } }
});
db.eventos_mantenimiento.createIndex({ id_vehiculo: 1, fecha: -1 });
// Un evento por visita y tipo: repetir la petición no duplica el costo
db.eventos_mantenimiento.createIndex({ id_visita: 1, id_tipo: 1 },
  { unique: true, partialFilterExpression: { id_visita: { $exists: true } } });

// ---------- Vista del tablero: meta, km restantes y estado ----------
db.createView("v_tablero", "vehiculos", [
  { $match: { archivado: false } },
  // Último servicio confirmado de cada componente y acción
  { $lookup: {
      from: "visitas_taller", let: { v: "$_id" }, as: "ultimos",
      pipeline: [
        { $match: { id_estado: "estado_confirmada", $expr: { $eq: ["$id_vehiculo", "$$v"] } } },
        { $sort: { fecha: -1, _id: -1 } },
        { $unwind: "$servicios" },
        { $group: { _id: { c: "$servicios.id_componente", a: "$servicios.id_accion" },
                    fecha: { $first: "$fecha" }, km: { $first: "$km" } } }
      ] } },
  // Lectura vigente
  { $lookup: {
      from: "lecturas_kilometraje", let: { v: "$_id" }, as: "lectura",
      pipeline: [
        { $match: { $expr: { $eq: ["$id_vehiculo", "$$v"] } } },
        { $sort: { fecha: -1 } }, { $limit: 1 }
      ] } },
  { $set: {
      lectura: { $arrayElemAt: ["$lectura", 0] },
      par: { $setUnion: [
        { $map: { input: "$planes", as: "p",
                  in: { c: "$$p.id_componente", a: "$$p.id_accion" } } },
        "$ultimos._id"
      ] } } },
  { $unwind: "$par" },
  { $set: {
      plan: { $arrayElemAt: [{ $filter: { input: "$planes", as: "p", cond: { $and: [
        { $eq: ["$$p.id_componente", "$par.c"] }, { $eq: ["$$p.id_accion", "$par.a"] } ] } } }, 0] },
      ultimo: { $arrayElemAt: [{ $filter: { input: "$ultimos", as: "u",
        cond: { $eq: ["$$u._id", "$par"] } } }, 0] } } },
  { $lookup: { from: "catalogos", localField: "par.c", foreignField: "_id", as: "comp" } },
  { $lookup: { from: "catalogos", localField: "par.a", foreignField: "_id", as: "acc" } },
  { $lookup: { from: "usuarios", localField: "lectura.origen", foreignField: "_id", as: "persona" } },
  { $set: { meta_km: { $add: ["$ultimo.km", "$plan.intervalo_km"] } } },   // null si falta un dato
  { $set: { km_restantes: { $cond: [
      { $and: [ { $ne: [{ $ifNull: ["$lectura", null] }, null] },
                { $gte: ["$lectura.fecha", "$ultimo.fecha"] } ] },
      { $subtract: ["$meta_km", "$lectura.km"] }, null ] } } },
  { $project: {
      _id: 0, id_vehiculo: "$_id", id_propietario: 1, placa: 1,
      id_componente: "$par.c", componente: { $arrayElemAt: ["$comp.nombre", 0] }, 
      id_accion: "$par.a", accion: { $arrayElemAt: ["$acc.nombre", 0] },
      ultimo_servicio_fecha: "$ultimo.fecha", ultimo_servicio_km: "$ultimo.km",
      intervalo_km: "$plan.intervalo_km", referencia: "$plan.referencia",
      lectura_km: "$lectura.km", lectura_fecha: "$lectura.fecha",
      lectura_origen: { $arrayElemAt: ["$persona.nombre", 0] },
      meta_km: 1, km_restantes: 1,
      estado: { $switch: {
        branches: [
          { case: { $eq: [{ $ifNull: ["$ultimo", null] }, null] }, then: "Sin servicio registrado" },
          { case: { $eq: [{ $ifNull: ["$plan", null] }, null] },   then: "Sin intervalo" },
          { case: { $eq: [{ $ifNull: ["$ultimo.km", null] }, null] }, then: "Completar kilometraje" },
          { case: { $eq: ["$km_restantes", null] },  then: "Actualizar odómetro" },
          { case: { $lte: ["$km_restantes", 0] },    then: "Pendiente" },
          { case: { $lte: ["$km_restantes", 500] },  then: "Próximo" }
        ],
        default: "Al día" } }
  } }
]);

// ---------- Catálogo inicial ----------
db.catalogos.insertMany([
  { _id: "rol_taller",                 nombre: "Taller",             activo: true },
  { _id: "rol_admin",                  nombre: "Administrador",        activo: true },
  { _id: "rol_cliente",                nombre: "Cliente",            activo: true },
  { _id: "accion_revision",            nombre: "Revisión",           activo: true },
  { _id: "accion_reemplazo",           nombre: "Reemplazo",          activo: true },
  { _id: "estado_borrador",            nombre: "Borrador",           activo: true },
  { _id: "estado_confirmada",          nombre: "Confirmada",         activo: true },
  { _id: "tipo_preventivo",            nombre: "Preventivo",         activo: true },
  { _id: "tipo_correctivo",            nombre: "Correctivo",         activo: true },
  { _id: "componente_aceite_motor",    nombre: "Aceite de motor",    activo: true },
  { _id: "componente_filtro_aceite",   nombre: "Filtro de aceite",   activo: true },
  { _id: "componente_filtro_aire",     nombre: "Filtro de aire",     activo: true },
  { _id: "componente_bujias",          nombre: "Bujías",             activo: true },
  { _id: "componente_pastillas_freno", nombre: "Pastillas de freno", activo: true },
  { _id: "componente_liquido_frenos",  nombre: "Líquido de frenos",  activo: true },
  { _id: "componente_refrigerante",    nombre: "Refrigerante",       activo: true },
  { _id: "componente_bateria",         nombre: "Batería",            activo: true },
  { _id: "componente_neumaticos",      nombre: "Neumáticos",         activo: true }
]);

print("Base creada: " + db.getName());
