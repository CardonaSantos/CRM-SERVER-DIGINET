import { PrismaClient } from '@prisma/client';
import { sembrarDemo } from './seed/demo';

/**
 * Datos de demostración (`npm run seed:demo`): 2 zonas, 3 planes, 3 sectores y 10 clientes con
 * sus facturas y pagos. Antes asegura el seed inicial. Repetible.
 */
const prisma = new PrismaClient();

sembrarDemo(prisma)
  .catch((error) => {
    console.error('Error en el seed de demostración:', error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
