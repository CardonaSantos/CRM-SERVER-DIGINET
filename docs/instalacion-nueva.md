# Instalación nueva (base de datos vacía)

Pasos, en este orden, con `DATABASE_URL_CRM` apuntando a la base nueva:

```bash
npx prisma migrate deploy   # crea las tablas
npx prisma db seed          # seed inicial (repetible)
npm run seed:demo           # opcional: clientes de demostración (repetible)
```

## Seed inicial (`prisma/seed.ts`)

Crea solo lo que falta; ejecutarlo otra vez no cambia nada (ni la empresa editada ni la contraseña).

| Qué | Valor por defecto |
|---|---|
| Empresa | `DIGINET` (si ya hay una empresa, se usa esa y no se crea otra) |
| Super administrador | `novasoporte@gmail.com`, contraseña temporal `Temporal.01` |
| Ubicaciones | 22 departamentos y 338 municipios de Guatemala (`prisma/departamentos-municipios.sql`) |

El super administrador (`SUPER_ADMIN`) tiene todos los permisos: salen del rol. **Cambiar la contraseña al primer ingreso.**
El resto de los datos de la empresa (dirección, teléfono, NIT, logos) se completa en la pantalla Empresa.

Otra instalación sin tocar el código, con variables de entorno al correr el seed:

| Variable | Por defecto |
|---|---|
| `SEED_EMPRESA_NOMBRE` | `DIGINET` |
| `SEED_ADMIN_NOMBRE` | `Administrador DIGINET` |
| `SEED_ADMIN_CORREO` | `novasoporte@gmail.com` |
| `SEED_ADMIN_CONTRASENA` | `Temporal.01` |

## Seed de demostración (`prisma/seed-demo.ts`)

Para probar o mostrar el sistema. Todo es ficticio:

- 2 zonas de facturación (pago el 5 y el 20), 3 planes y 3 sectores (Huehuetenango y Chiantla).
- 10 clientes con IP, ubicación, contactos y de 3 a 4 meses de facturas y pagos: 3 al día, 3 con una factura
  pendiente (una con abono), 2 atrasados, 1 moroso y 1 moroso suspendido.
- Sin routers, cuentas PPPoE ni contratos: eso necesita configuración de cada instalación.
- **No envía mensajes**: las zonas y los clientes quedan con recordatorios y avisos apagados.
- Las zonas quedan con el corte en `DESACTIVADO`. Cada mes el sistema seguirá generando facturas a estos clientes
  como a cualquier otro.

No usarlo en una base de producción con clientes reales.
