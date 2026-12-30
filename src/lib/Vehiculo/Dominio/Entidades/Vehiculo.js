class Vehiculo {
  constructor({ id_propietario, placa, numero_chasis, marca, modelo, anio }) {
    const error = (mensaje) => Object.assign(new Error(mensaje), { statusCode: 400 });

    if (typeof id_propietario !== 'string' || !/^[0-9a-fA-F]{24}$/.test(id_propietario)) {
      throw error('El id_propietario es invalido');
    }

    // Primero se normaliza y después se valida: " abc-123 " pasa a "ABC-123"
    const placaNormalizada = typeof placa === 'string' ? placa.trim().toUpperCase() : '';
    if (!/^[A-Z0-9-]{3,10}$/.test(placaNormalizada)) {
      throw error('La placa debe tener entre 3 y 10 letras, numeros o guiones');
    }

    // Validar marca
    if (typeof marca !== 'string' || !marca.trim()) {
        throw error('La marca es requerida');
    }
    // Validar modelo
    if (typeof modelo !== 'string' || !modelo.trim()) {
        throw error('El modelo es requerido');
    }
    // Validar anio
    if (!Number.isInteger(anio) || anio < 1900 || anio > 2100) {
     throw error('El anio debe ser un entero entre 1900 y 2100');
    }
    // Validar numero_chasis, solo si es distinto de undefined
    if (numero_chasis !== undefined) {                                    // ¿vino?
        if (typeof numero_chasis !== 'string' || !numero_chasis.trim()) {   // ¿es inválido?
            throw error('El numero de chasis no puede estar vacio');
        }     
    }
    Object.assign(this, {
      id_propietario,
      placa: placaNormalizada,
      marca: marca.trim(),
      modelo: modelo.trim(),
      anio,
    });

    // Si no vino, el campo no debe existir: MongoDB guardaria undefined como null
    if (numero_chasis !== undefined) {
      this.numero_chasis = numero_chasis.trim();
    }
  }
}

module.exports = Vehiculo;