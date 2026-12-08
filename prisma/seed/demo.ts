import { PrismaClient } from '@prisma/client';
import { sembrarInicial } from './inicial';

/**
 * Datos de demostración: 2 zonas de facturación, 3 planes, 3 sectores y 10 clientes con sus
 * facturas y pagos. Todo es ficticio. No hay routers, cuentas PPPoE ni contratos: eso necesita
 * configuración propia de cada instalación.
 *
 * Seguridad: las zonas y los clientes de demostración NO envían recordatorios ni avisos
 * (WhatsApp, etc.), para no escribirle a nadie. Repetible: lo que ya existe se reutiliza.
 */

const MEDIANOCHE_GUATEMALA_UTC = 6;
const HORA_MS = 3_600_000;
const NOTA_DEMO = 'Cliente de demostración';

const MESES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

const ZONAS = [
  {
    clave: 'A',
    nombre: 'Zona A (pago el 5)',
    diaGeneracionFactura: 1,
    diaPago: 5,
  },
  {
    clave: 'B',
    nombre: 'Zona B (pago el 20)',
    diaGeneracionFactura: 15,
    diaPago: 20,
  },
] as const;

const PLANES = [
  {
    clave: 'hogar',
    nombre: 'Plan Hogar 10 Mbps',
    velocidad: '10 Mbps',
    precio: 150,
  },
  {
    clave: 'familiar',
    nombre: 'Plan Familiar 20 Mbps',
    velocidad: '20 Mbps',
    precio: 200,
  },
  {
    clave: 'plus',
    nombre: 'Plan Plus 30 Mbps',
    velocidad: '30 Mbps',
    precio: 250,
  },
] as const;

const SECTORES = [
  {
    clave: 'centro',
    nombre: 'Centro',
    municipio: 'Huehuetenango',
    descripcion: 'Casco urbano de Huehuetenango',
  },
  {
    clave: 'flores',
    nombre: 'Colonia Las Flores',
    municipio: 'Huehuetenango',
    descripcion: 'Colonia residencial',
  },
  {
    clave: 'chiantla',
    nombre: 'Chiantla Centro',
    municipio: 'Chiantla',
    descripcion: 'Casco urbano de Chiantla',
  },
] as const;

type ZonaClave = (typeof ZONAS)[number]['clave'];
type PlanClave = (typeof PLANES)[number]['clave'];
type SectorClave = (typeof SECTORES)[number]['clave'];

interface ClienteDemo {
  nombre: string;
  apellidos: string;
  dpi: string;
  telefono: string;
  direccion: string;
  zona: ZonaClave;
  plan: PlanClave;
  sector: SectorClave;
  /** Cuántas de sus últimas facturas están sin pagar (0 = al día). */
  deuda: 0 | 1 | 2 | 3;
  /** La factura más antigua que debe tiene un abono a medias. */
  abono?: boolean;
  suspendido?: boolean;
  /** Paga la última factura con depósito (lleva boleta). */
  deposito?: boolean;
  referencia?: { nombre: string; telefono: string };
  contacto?: {
    nombre: string;
    telefono: string;
    relacion:
      | 'FAMILIAR'
      | 'CONYUGE'
      | 'TRABAJO'
      | 'VECINO'
      | 'PAGADOR'
      | 'OTRO';
  };
}

const CLIENTES: ClienteDemo[] = [
  {
    nombre: 'Carlos Humberto',
    apellidos: 'Méndez López',
    dpi: '2543178691301',
    telefono: '55501101',
    direccion: '3a avenida 4-25, zona 1, Huehuetenango',
    zona: 'A',
    plan: 'hogar',
    sector: 'centro',
    deuda: 0,
  },
  {
    nombre: 'María Fernanda',
    apellidos: 'Alvarado Pérez',
    dpi: '2417854321301',
    telefono: '55501102',
    direccion: '5a calle 7-12, Colonia Las Flores, Huehuetenango',
    zona: 'B',
    plan: 'familiar',
    sector: 'flores',
    deuda: 0,
    contacto: {
      nombre: 'Julio Alvarado',
      telefono: '55501202',
      relacion: 'FAMILIAR',
    },
  },
  {
    nombre: 'José Luis',
    apellidos: 'Ramírez Castillo',
    dpi: '2689034571301',
    telefono: '55501103',
    direccion: '2a avenida 8-40, zona 1, Huehuetenango',
    zona: 'A',
    plan: 'plus',
    sector: 'centro',
    deuda: 0,
    deposito: true,
  },
  {
    nombre: 'Ana Lucía',
    apellidos: 'Morales Ortiz',
    dpi: '2356712981302',
    telefono: '55501104',
    direccion: '1a calle 3-18, barrio San Antonio, Chiantla',
    zona: 'B',
    plan: 'hogar',
    sector: 'chiantla',
    deuda: 1,
    referencia: { nombre: 'Marta Ortiz', telefono: '55501204' },
  },
  {
    nombre: 'Luis Fernando',
    apellidos: 'Gómez Hernández',
    dpi: '2790145631301',
    telefono: '55501105',
    direccion: '4a calle 6-30, Colonia Las Flores, Huehuetenango',
    zona: 'A',
    plan: 'familiar',
    sector: 'flores',
    deuda: 1,
  },
  {
    nombre: 'Rosa Elvira',
    apellidos: 'Díaz Aguilar',
    dpi: '2234589121301',
    telefono: '55501106',
    direccion: '6a avenida 2-15, zona 1, Huehuetenango',
    zona: 'B',
    plan: 'hogar',
    sector: 'centro',
    deuda: 1,
    abono: true,
  },
  {
    nombre: 'Marvin Eduardo',
    apellidos: 'Pérez Domingo',
    dpi: '2901267841302',
    telefono: '55501107',
    direccion: '2a calle 5-09, Chiantla',
    zona: 'A',
    plan: 'hogar',
    sector: 'chiantla',
    deuda: 2,
    contacto: {
      nombre: 'Elena Domingo',
      telefono: '55501207',
      relacion: 'FAMILIAR',
    },
  },
  {
    nombre: 'Sandra Patricia',
    apellidos: 'Mérida García',
    dpi: '2478123691301',
    telefono: '55501108',
    direccion: '7a avenida 3-22, zona 1, Huehuetenango',
    zona: 'B',
    plan: 'familiar',
    sector: 'centro',
    deuda: 2,
  },
  {
    nombre: 'Edgar Rolando',
    apellidos: 'Tomás Jacinto',
    dpi: '2615890231301',
    telefono: '55501109',
    direccion: '3a calle 9-14, Colonia Las Flores, Huehuetenango',
    zona: 'A',
    plan: 'plus',
    sector: 'flores',
    deuda: 3,
    referencia: { nombre: 'Ricardo Tomás', telefono: '55501209' },
  },
  {
    nombre: 'Karla Vanessa',
    apellidos: 'Cifuentes Maldonado',
    dpi: '2347016891301',
    telefono: '55501110',
    direccion: '8a avenida 1-33, zona 1, Huehuetenango',
    zona: 'B',
    plan: 'hogar',
    sector: 'centro',
    deuda: 3,
    suspendido: true,
  },
];

const normalizarBusqueda = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** Mes `anio/mes` (1-12) desplazado `delta` meses. */
function mesDesplazado(
  anio: number,
  mes: number,
  delta: number,
): { anio: number; mes: number } {
  const f = new Date(Date.UTC(anio, mes - 1 + delta, 1));
  return { anio: f.getUTCFullYear(), mes: f.getUTCMonth() + 1 };
}

/** Un día del mes, a las 00:00 de Guatemala; un día que el mes no tiene pasa a su último día. */
function diaGuatemala(anio: number, mes: number, dia: number): Date {
  const ultimo = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return new Date(
    Date.UTC(anio, mes - 1, Math.min(dia, ultimo), MEDIANOCHE_GUATEMALA_UTC),
  );
}

export async function sembrarDemo(
  prisma: PrismaClient,
  ahora: Date = new Date(),
): Promise<void> {
  const { empresaId, adminId } = await sembrarInicial(prisma);
  console.log('Seed demo:');

  // Mes actual y día de hoy en Guatemala (UTC-6, sin horario de verano).
  const gt = new Date(ahora.getTime() - 6 * HORA_MS);
  const anioActual = gt.getUTCFullYear();
  const mesActual = gt.getUTCMonth() + 1;
  const inicioHoy = new Date(
    Date.UTC(
      gt.getUTCFullYear(),
      gt.getUTCMonth(),
      gt.getUTCDate(),
      MEDIANOCHE_GUATEMALA_UTC,
    ),
  );

  const zonas = new Map<
    ZonaClave,
    { id: number; diaPago: number; diaGeneracion: number }
  >();
  for (const z of ZONAS) {
    const existente = await prisma.facturacionZona.findFirst({
      where: { empresaId, nombre: z.nombre, eliminadoEn: null },
    });
    const zona =
      existente ??
      (await prisma.facturacionZona.create({
        data: {
          empresaId,
          nombre: z.nombre,
          diaGeneracionFactura: z.diaGeneracionFactura,
          diaPago: z.diaPago,
          diasGraciaCorte: 3,
          modoCorte: 'DESACTIVADO',
          // Demostración: sin mensajes a nadie.
          enviarRecordatorio: false,
          enviarAvisoPago: false,
          enviarRecordatorio1: false,
          enviarRecordatorio2: false,
          enviarRecordatorioGeneracion: false,
          whatsapp: false,
          telegram: false,
        },
      }));
    zonas.set(z.clave, {
      id: zona.id,
      diaPago: zona.diaPago,
      diaGeneracion: zona.diaGeneracionFactura,
    });
  }

  const planes = new Map<
    PlanClave,
    { id: number; nombre: string; precio: number }
  >();
  for (const p of PLANES) {
    const existente = await prisma.servicioInternet.findFirst({
      where: { empresaId, nombre: p.nombre, eliminadoEn: null },
    });
    const plan =
      existente ??
      (await prisma.servicioInternet.create({
        data: {
          empresaId,
          nombre: p.nombre,
          velocidad: p.velocidad,
          precio: p.precio,
          estado: 'ACTIVO',
        },
      }));
    planes.set(p.clave, {
      id: plan.id,
      nombre: plan.nombre,
      precio: plan.precio,
    });
  }

  const huehuetenango = await prisma.departamento.findUniqueOrThrow({
    where: { nombre: 'Huehuetenango' },
  });
  const sectores = new Map<SectorClave, { id: number; municipioId: number }>();
  for (const s of SECTORES) {
    const municipio = await prisma.municipio.findFirstOrThrow({
      where: { nombre: s.municipio, departamentoId: huehuetenango.id },
    });
    const existente = await prisma.sector.findFirst({
      where: { nombre: s.nombre, municipioId: municipio.id, eliminadoEn: null },
    });
    const sector =
      existente ??
      (await prisma.sector.create({
        data: {
          nombre: s.nombre,
          descripcion: s.descripcion,
          municipioId: municipio.id,
        },
      }));
    sectores.set(s.clave, { id: sector.id, municipioId: municipio.id });
  }
  console.log(
    `  ${zonas.size} zonas, ${planes.size} planes, ${sectores.size} sectores.`,
  );

  let creados = 0;
  for (const [i, c] of CLIENTES.entries()) {
    if (
      await prisma.clienteInternet.findFirst({
        where: { empresaId, dpi: c.dpi },
      })
    )
      continue;
    const zona = zonas.get(c.zona)!;
    const plan = planes.get(c.plan)!;
    const sector = sectores.get(c.sector)!;
    const antiguedad = mesDesplazado(anioActual, mesActual, -3);
    const instalacion = diaGuatemala(antiguedad.anio, antiguedad.mes, 10);

    await prisma.$transaction(async (tx) => {
      const cliente = await tx.clienteInternet.create({
        data: {
          empresaId,
          asesorId: adminId,
          nombre: c.nombre,
          apellidos: c.apellidos,
          searchNombre: normalizarBusqueda(`${c.nombre} ${c.apellidos}`),
          dpi: c.dpi,
          nota: NOTA_DEMO,
          telefono: c.telefono,
          direccion: c.direccion,
          contactoReferenciaNombre: c.referencia?.nombre ?? null,
          contactoReferenciaTelefono: c.referencia?.telefono ?? null,
          ssidRouter: `DIGINET_${String(i + 1).padStart(2, '0')}`,
          contrasenaWifi: `wifi${2026 + i}demo`,
          fechaInstalacion: instalacion,
          creadoEn: instalacion,
          servicioInternetId: plan.id,
          sectorId: sector.id,
          municipioId: sector.municipioId,
          departamentoId: huehuetenango.id,
          facturacionZonaId: zona.id,
          // Demostración: nunca recordatorios.
          enviarRecordatorio: false,
          estadoCliente: c.suspendido ? 'SUSPENDIDO' : 'ACTIVO',
          estadoCobranza: (
            ['AL_DIA', 'PAGO_PENDIENTE', 'ATRASADO', 'MOROSO'] as const
          )[c.deuda],
        },
      });
      await tx.iP.create({
        data: {
          clienteId: cliente.id,
          direccionIp: `10.20.${30 + (i % 2)}.${10 + i}`,
          gateway: `10.20.${30 + (i % 2)}.1`,
          mascara: '255.255.255.0',
        },
      });
      await tx.ubicacion.create({
        data: {
          clienteId: cliente.id,
          empresaId,
          latitud: 15.3197 + (i - 5) * 0.0021,
          longitud: -91.4726 + (((i * 7) % 10) - 5) * 0.0019,
        },
      });
      if (c.contacto)
        await tx.clienteContacto.create({
          data: { clienteId: cliente.id, ...c.contacto, whatsapp: true },
        });

      // Facturas: los últimos 4 meses cuyo día de generación ya pasó; las últimas `deuda` sin pagar.
      const facturas: {
        anio: number;
        mes: number;
        emision: Date;
        vence: Date;
      }[] = [];
      for (const delta of [-3, -2, -1, 0]) {
        const { anio, mes } = mesDesplazado(anioActual, mesActual, delta);
        const emision = new Date(
          diaGuatemala(anio, mes, zona.diaGeneracion).getTime() + 12 * HORA_MS,
        );
        if (emision <= ahora)
          facturas.push({
            anio,
            mes,
            emision,
            vence: diaGuatemala(anio, mes, zona.diaPago),
          });
      }
      const primeraSinPagar = facturas.length - c.deuda;

      for (const [k, f] of facturas.entries()) {
        const periodo = `${f.anio}${String(f.mes).padStart(2, '0')}`;
        const sinPagar = k >= primeraSinPagar;
        const abonoAqui = sinPagar && c.abono && k === primeraSinPagar;
        const pagado = sinPagar
          ? abonoAqui
            ? Math.round(plan.precio / 2)
            : 0
          : plan.precio;
        const saldo = plan.precio - pagado;
        const estado = !sinPagar
          ? 'PAGADA'
          : abonoAqui
            ? 'PARCIAL'
            : f.vence < inicioHoy
              ? 'VENCIDA'
              : 'PENDIENTE';

        let fechaPago: Date | null = null;
        if (pagado > 0) {
          const previsto = new Date(
            f.vence.getTime() - 2 * 24 * HORA_MS + 15 * HORA_MS,
          );
          fechaPago = new Date(
            Math.min(
              Math.max(previsto.getTime(), f.emision.getTime() + HORA_MS),
              ahora.getTime() - HORA_MS,
            ),
          );
        }

        const factura = await tx.facturaInternet.create({
          data: {
            empresaId,
            clienteId: cliente.id,
            facturacionZonaId: zona.id,
            creadorId: adminId,
            periodo,
            montoPago: plan.precio,
            saldoPendiente: saldo,
            estadoFacturaInternet: estado,
            fechaPagoEsperada: f.vence,
            fechaPagada: estado === 'PAGADA' ? fechaPago : null,
            creadoEn: f.emision,
            detalleFactura: `Factura correspondiente a ${MESES[f.mes - 1]} ${f.anio} por Q${plan.precio.toFixed(2)} | ${plan.nombre}`,
            nombreClienteFactura: `${c.nombre} ${c.apellidos}`,
          },
        });
        if (fechaPago) {
          const conDeposito = c.deposito && k === facturas.length - 1;
          await tx.pagoFacturaInternet.create({
            data: {
              facturaInternetId: factura.id,
              clienteId: cliente.id,
              montoPagado: pagado,
              metodoPago: conDeposito ? 'DEPOSITO' : 'EFECTIVO',
              numeroBoleta: conDeposito
                ? `DEMO-${String(i + 1).padStart(4, '0')}-${periodo}`
                : null,
              fechaPago,
              creadoEn: fechaPago,
              cobradorId: adminId,
              origen: 'OFICINA',
            },
          });
        }
      }
    });
    creados++;
  }
  console.log(
    `  Clientes: ${creados} creados, ${CLIENTES.length - creados} ya existían.`,
  );
}
