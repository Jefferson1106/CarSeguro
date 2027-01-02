SET client_encoding = 'UTF8';
BEGIN;

-- ---------- 1. catalogos (roles, acciones, estados, tipos y componentes) ----------
CREATE TABLE catalogos (
  id     integer PRIMARY KEY CHECK (id BETWEEN 1 AND 4999),
  nombre text    NOT NULL UNIQUE CHECK (nombre <> ''),
  activo boolean NOT NULL
);

-- ---------- 2. usuarios ----------
CREATE TABLE usuarios (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre     text        NOT NULL CHECK (nombre <> ''),
  correo     text        NOT NULL UNIQUE,
  id_rol     integer     NOT NULL REFERENCES catalogos (id) CHECK (id_rol BETWEEN 1 AND 999),
  hash_clave text        NOT NULL,
  creado_en  timestamptz NOT NULL
);

-- ---------- 3. vehiculos ----------
CREATE TABLE vehiculos (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_propietario integer     NOT NULL REFERENCES usuarios (id),
  placa          text        NOT NULL UNIQUE CHECK (placa ~ '^[A-Z0-9-]{3,10}$'),
  numero_chasis  text        UNIQUE CHECK (numero_chasis <> ''),
  marca          text        NOT NULL CHECK (marca <> ''),
  modelo         text        NOT NULL CHECK (modelo <> ''),
  anio           integer     NOT NULL CHECK (anio BETWEEN 1900 AND 2100),
  archivado      boolean     NOT NULL DEFAULT false,
  creado_en      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON vehiculos (id_propietario);

-- ---------- 4. planes_mantenimiento (planes de cada vehiculo) ----------
CREATE TABLE planes_mantenimiento (
  id_vehiculo   integer NOT NULL REFERENCES vehiculos (id),
  id_componente integer NOT NULL REFERENCES catalogos (id) CHECK (id_componente BETWEEN 4000 AND 4999),
  id_accion     integer NOT NULL REFERENCES catalogos (id) CHECK (id_accion BETWEEN 1000 AND 1999),
  intervalo_km  integer NOT NULL CHECK (intervalo_km >= 1),
  referencia    text,
  PRIMARY KEY (id_vehiculo, id_componente, id_accion)
);

-- ---------- 5. visitas_taller ----------
CREATE TABLE visitas_taller (
  id                 integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_vehiculo        integer     NOT NULL REFERENCES vehiculos (id),
  id_autor           integer     NOT NULL REFERENCES usuarios (id),
  fecha              timestamptz NOT NULL,
  km                 integer     CHECK (km >= 0),
  id_estado          integer     NOT NULL REFERENCES catalogos (id),
  clave_confirmacion text        UNIQUE CHECK (clave_confirmacion <> ''),
  confirmada_en      timestamptz,
  -- 2000 = Borrador, 2001 = Confirmada
  CHECK (
    (id_estado = 2000 AND confirmada_en IS NULL) OR
    (id_estado = 2001 AND confirmada_en IS NOT NULL AND clave_confirmacion IS NOT NULL)
  )
);
CREATE INDEX ON visitas_taller (id_vehiculo, fecha DESC);

-- ---------- 6. visita_servicios (servicios de cada visita) ----------
CREATE TABLE visita_servicios (
  id_visita     integer NOT NULL REFERENCES visitas_taller (id) ON DELETE CASCADE,
  id_componente integer NOT NULL REFERENCES catalogos (id) CHECK (id_componente BETWEEN 4000 AND 4999),
  id_accion     integer NOT NULL REFERENCES catalogos (id) CHECK (id_accion BETWEEN 1000 AND 1999),
  descripcion   text,
  PRIMARY KEY (id_visita, id_componente, id_accion)
);

-- ---------- 7. visita_correcciones (cambios a visitas confirmadas) ----------
CREATE TABLE visita_correcciones (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_visita      integer     NOT NULL REFERENCES visitas_taller (id),
  id_usuario     integer     NOT NULL REFERENCES usuarios (id),
  fecha          timestamptz NOT NULL DEFAULT now(),
  valor_anterior jsonb       NOT NULL,
  valor_nuevo    jsonb       NOT NULL,
  motivo         text
);
CREATE INDEX ON visita_correcciones (id_visita);

-- ---------- 8. lecturas_kilometraje ----------
CREATE TABLE lecturas_kilometraje (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_vehiculo integer     NOT NULL REFERENCES vehiculos (id),
  id_visita   integer     UNIQUE REFERENCES visitas_taller (id),
  fecha       timestamptz NOT NULL,
  km          integer     NOT NULL CHECK (km >= 0),
  origen      integer     NOT NULL REFERENCES usuarios (id),
  UNIQUE (id_vehiculo, fecha)
);

-- ---------- 9. eventos_mantenimiento (tipo y costo) ----------
CREATE TABLE eventos_mantenimiento (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  id_tipo     integer       NOT NULL REFERENCES catalogos (id) CHECK (id_tipo BETWEEN 3000 AND 3999),
  id_vehiculo integer       NOT NULL REFERENCES vehiculos (id),
  id_visita   integer       REFERENCES visitas_taller (id),
  id_lectura  integer       REFERENCES lecturas_kilometraje (id),
  id_actor    integer       NOT NULL REFERENCES usuarios (id),
  fecha       timestamptz   NOT NULL,
  costo       numeric(12,2) NOT NULL CHECK (costo >= 0),
  motivo      text,
  UNIQUE (id_visita, id_tipo)
);
CREATE INDEX ON eventos_mantenimiento (id_vehiculo, fecha DESC);

-- ---------- Catálogo inicial ----------
INSERT INTO catalogos (id, nombre, activo) VALUES
  (1, 'Taller', true), (2, 'Administrador', true), (3, 'Cliente', true),
  (1000, 'Revisión', true), (1001, 'Reemplazo', true),
  (2000, 'Borrador', true), (2001, 'Confirmada', true),
  (3000, 'Preventivo', true), (3001, 'Correctivo', true),
  (4000, 'Aceite de motor', true), (4001, 'Filtro de aceite', true),
  (4002, 'Filtro de aire', true), (4003, 'Bujías', true),
  (4004, 'Pastillas de freno', true), (4005, 'Líquido de frenos', true),
  (4006, 'Refrigerante', true), (4007, 'Batería', true), (4008, 'Neumáticos', true);

-- Cada secuencia empieza después del último id ya insertado en su grupo
CREATE SEQUENCE catalogo_rol_seq        START 4    MAXVALUE 999;
CREATE SEQUENCE catalogo_accion_seq     START 1002 MAXVALUE 1999;
CREATE SEQUENCE catalogo_estado_seq     START 2002 MAXVALUE 2999;
CREATE SEQUENCE catalogo_tipo_seq       START 3002 MAXVALUE 3999;
CREATE SEQUENCE catalogo_componente_seq START 4009 MAXVALUE 4999;

COMMIT;