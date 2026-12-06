/**
 * ARMUX GROUP — API de inventario y pedidos sobre Google Sheets.
 *
 * Qué hace:
 *   GET  ?action=catalogo  → productos, tasas, impuestos, métodos de pago y entrega (JSON)
 *   POST {action:"pedido"} → valida stock y precios contra la hoja, guarda el pedido,
 *                            descuenta inventario y devuelve el número de pedido
 *
 * Instalación (una sola vez): ver INSTRUCCIONES.md
 *   1. Pegar este archivo en Extensiones → Apps Script.
 *   2. Ejecutar la función configurarHoja.
 *   3. Implementar → Nueva implementación → Aplicación web
 *      (Ejecutar como: yo · Quién tiene acceso: cualquier usuario).
 */

/* ============================ Estructura de la hoja ============================ */

const HOJAS = {
  productos: 'Productos',
  config: 'Configuración',
  pagos: 'Pagos',
  entregas: 'Entregas',
  pedidos: 'Pedidos',
};

const COLS_PRODUCTOS = [
  'sku', 'nombre', 'categoria', 'marca', 'descripcion', 'precio_usd', 'precio_oferta_usd',
  'cantidad', 'estado', 'tallas', 'imagen_url', 'destacado',
];
const COLS_PAGOS = ['id', 'nombre', 'moneda', 'aplica_igtf', 'instrucciones', 'activo'];
const COLS_ENTREGAS = ['id', 'nombre', 'costo_usd', 'requiere_direccion', 'detalle', 'activo'];
const COLS_PEDIDOS = [
  'numero', 'fecha', 'estado', 'cliente', 'telefono', 'documento', 'entrega', 'direccion', 'pago',
  'productos', 'subtotal_usd', 'iva_usd', 'envio_usd', 'igtf_usd', 'total_usd', 'tasa_bs', 'total_bs', 'notas',
];

const ESTADOS = ['En stock', 'Agotado', 'Oculto'];
const MONEDAS = ['USD', 'VES', 'EUR', 'USDT'];

/** clave, valor inicial, explicación (se muestra en la columna C de Configuración) */
const CONFIG_INICIAL = [
  ['nombre_tienda', 'ARMUX GROUP', 'Nombre que aparece en los mensajes y el pedido'],
  ['whatsapp', '', 'Número con código de país, solo dígitos. Ej: 584141234567'],
  ['monedas', 'USD,VES,EUR,USDT', 'Monedas que se pueden elegir en la tienda, separadas por coma'],
  ['tasa_modo', 'AUTO', 'AUTO = tasa oficial BCV automática · MANUAL = usa tasa_bs_manual'],
  ['tasa_bs_manual', '', 'Bolívares por dólar. Se usa en modo MANUAL o si la automática falla'],
  ['usdt_por_usd', 1, 'Cuántos USDT se cobran por cada dólar del precio (1 = igual)'],
  ['iva_porcentaje', 16, 'Alícuota de IVA'],
  ['precios_incluyen_iva', 'SI', 'SI = el precio de la hoja ya trae IVA · NO = se suma al total'],
  ['cobrar_igtf', 'NO', 'SI = suma IGTF cuando el método de pago lo tiene marcado'],
  ['igtf_porcentaje', 3, 'Alícuota de IGTF para pagos en divisas'],
  ['stock_bajo', 5, 'Desde cuántas unidades se muestra "Quedan N"'],
  ['mostrar_agotados', 'SI', 'SI = los agotados se ven en la tienda marcados como agotados'],
  ['descontar_stock', 'SI', 'SI = cada pedido resta unidades de la columna cantidad'],
  ['tasa_bs_actual', '', '(automático) Última tasa BCV dólar leída'],
  ['tasa_eur_bs_actual', '', '(automático) Última tasa BCV euro leída'],
  ['tasa_fuente', '', '(automático) De dónde salió la tasa'],
  ['tasa_fecha', '', '(automático) Cuándo se leyó'],
];

const CACHE_CATALOGO = 'catalogo_v1';
const CACHE_SEGUNDOS = 15; // la tienda nunca verá datos con más de ~15 s de atraso
const TASA_MINUTOS = 30; // cada cuánto se vuelve a pedir la tasa oficial

/* ================================ Menú y setup ================================ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('ARMUX')
    .addItem('Configurar hoja (primera vez)', 'configurarHoja')
    .addItem('Actualizar tasa BCV ahora', 'actualizarTasaAhora')
    .addItem('Ver enlace de la API', 'verEnlaceApi')
    .addToUi();
}

/** Crea las pestañas, encabezados, listas desplegables y datos de ejemplo. No borra lo que ya exista. */
function configurarHoja() {
  const ss = SpreadsheetApp.getActive();

  const productos = prepararHoja_(ss, HOJAS.productos, COLS_PRODUCTOS);
  if (productos.getLastRow() < 2) {
    productos.getRange(2, 1, 3, COLS_PRODUCTOS.length).setValues([
      ['CAL-001', 'Bota de seguridad dieléctrica', 'Calzado de seguridad', 'Armux', 'Puntera de composite y suela antideslizante.', 48, 42, 36, 'En stock', '38,39,40,41,42,43,44', '', true],
      ['CAB-001', 'Casco dieléctrico con ratchet', 'Protección de cabeza', 'Armux', 'Suspensión de 6 apoyos.', 14.5, '', 120, 'En stock', '', '', true],
      ['MAN-001', 'Guante anticorte recubierto', 'Protección de manos', 'Armux', 'Recubrimiento de nitrilo.', 6.8, '', 0, 'Agotado', 'S,M,L,XL', '', false],
    ]);
  }
  const filas = Math.max(productos.getMaxRows() - 1, 1);
  const col = (nombre) => COLS_PRODUCTOS.indexOf(nombre) + 1;
  productos.getRange(2, col('estado'), filas).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build());
  productos.getRange(2, col('destacado'), filas).insertCheckboxes();
  productos.getRange(2, col('precio_usd'), filas, 2).setNumberFormat('#,##0.00');
  productos.getRange(2, col('cantidad'), filas).setDataValidation(
    SpreadsheetApp.newDataValidation().requireNumberGreaterThanOrEqualTo(0).setAllowInvalid(false)
      .setHelpText('Unidades disponibles. Vacío = no se lleva conteo.').build());
  // Colores: agotado en rojo suave, en stock en verde suave
  const rangoEstado = productos.getRange(2, col('estado'), filas);
  productos.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Agotado').setBackground('#FDE2DD').setRanges([rangoEstado]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('En stock').setBackground('#DDF3E4').setRanges([rangoEstado]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Oculto').setBackground('#E7E9EE').setRanges([rangoEstado]).build(),
  ]);

  const config = prepararHoja_(ss, HOJAS.config, ['clave', 'valor', 'para qué sirve']);
  const existentes = config.getLastRow() > 1
    ? config.getRange(2, 1, config.getLastRow() - 1, 1).getValues().map((r) => String(r[0]).trim())
    : [];
  CONFIG_INICIAL.filter((fila) => existentes.indexOf(fila[0]) === -1)
    .forEach((fila) => config.appendRow(fila));
  config.setColumnWidth(1, 190).setColumnWidth(2, 170).setColumnWidth(3, 520);

  const pagos = prepararHoja_(ss, HOJAS.pagos, COLS_PAGOS);
  if (pagos.getLastRow() < 2) {
    pagos.getRange(2, 1, 5, COLS_PAGOS.length).setValues([
      ['pago-movil', 'Pago móvil', 'VES', false, 'Te enviamos los datos por WhatsApp al confirmar.', true],
      ['transferencia', 'Transferencia en bolívares', 'VES', false, 'Te enviamos los datos por WhatsApp al confirmar.', true],
      ['zelle', 'Zelle', 'USD', true, 'Te enviamos el correo Zelle al confirmar.', true],
      ['efectivo', 'Efectivo en dólares', 'USD', true, 'Pagas al retirar o recibir.', true],
      ['usdt', 'USDT (Binance Pay)', 'USDT', true, 'Te enviamos el ID de Binance al confirmar.', true],
    ]);
  }
  pagos.getRange(2, 3, pagos.getMaxRows() - 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(MONEDAS, true).setAllowInvalid(false).build());
  pagos.getRange(2, 4, pagos.getMaxRows() - 1).insertCheckboxes();
  pagos.getRange(2, 6, pagos.getMaxRows() - 1).insertCheckboxes();

  const entregas = prepararHoja_(ss, HOJAS.entregas, COLS_ENTREGAS);
  if (entregas.getLastRow() < 2) {
    entregas.getRange(2, 1, 3, COLS_ENTREGAS.length).setValues([
      ['retiro', 'Retiro en tienda', 0, false, 'Sin costo', true],
      ['delivery', 'Delivery en la ciudad', 3, true, 'Mismo día o siguiente', true],
      ['encomienda', 'Envío nacional por encomienda', 0, true, 'Cobro en destino', true],
    ]);
  }
  entregas.getRange(2, 4, entregas.getMaxRows() - 1).insertCheckboxes();
  entregas.getRange(2, 6, entregas.getMaxRows() - 1).insertCheckboxes();

  prepararHoja_(ss, HOJAS.pedidos, COLS_PEDIDOS);

  const hoja1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (hoja1 && hoja1.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(hoja1);

  limpiarCache_();
  actualizarTasaAhora();
}

function prepararHoja_(ss, nombre, encabezados) {
  const hoja = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
  hoja.getRange(1, 1, 1, encabezados.length).setValues([encabezados])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#1B3A66');
  hoja.setFrozenRows(1);
  return hoja;
}

function actualizarTasaAhora() {
  PropertiesService.getScriptProperties().deleteProperty('tasas');
  const tasas = obtenerTasas_(leerConfig_());
  limpiarCache_();
  SpreadsheetApp.getActive().toast(
    'Bs. ' + tasas.VES + ' por dólar · ' + tasas.fuente, 'Tasa actualizada', 6);
}

function verEnlaceApi() {
  const url = ScriptApp.getService().getUrl();
  SpreadsheetApp.getUi().alert(url
    ? 'Copia este enlace en el archivo .env de la web (VITE_SHEETS_API_URL):\n\n' + url
    : 'Aún no hay una implementación. Ve a Implementar → Nueva implementación → Aplicación web.');
}

/**
 * Al editar la hoja: si la cantidad llega a 0 se marca "Agotado" sola,
 * y si un agotado vuelve a tener unidades pasa a "En stock".
 */
function onEdit(e) {
  try {
    const hoja = e.range.getSheet();
    limpiarCache_();
    if (hoja.getName() !== HOJAS.productos || e.range.getRow() < 2) return;
    const colCantidad = COLS_PRODUCTOS.indexOf('cantidad') + 1;
    const colEstado = COLS_PRODUCTOS.indexOf('estado') + 1;
    if (e.range.getColumn() > colCantidad || e.range.getLastColumn() < colCantidad) return;

    const filas = e.range.getNumRows();
    const cantidades = hoja.getRange(e.range.getRow(), colCantidad, filas, 1).getValues();
    const rangoEstado = hoja.getRange(e.range.getRow(), colEstado, filas, 1);
    const estados = rangoEstado.getValues();
    cantidades.forEach((fila, i) => {
      const cantidad = fila[0];
      if (cantidad === '' || cantidad === null) return;
      if (Number(cantidad) <= 0 && estados[i][0] === 'En stock') estados[i][0] = 'Agotado';
      else if (Number(cantidad) > 0 && estados[i][0] === 'Agotado') estados[i][0] = 'En stock';
    });
    rangoEstado.setValues(estados);
  } catch (error) {
    console.error(error);
  }
}

/* ================================== API web ================================== */

function doGet(e) {
  try {
    const accion = (e && e.parameter && e.parameter.action) || 'catalogo';
    if (accion !== 'catalogo') return json_({ ok: false, error: 'Acción desconocida.' });

    const cache = CacheService.getScriptCache();
    const guardado = cache.get(CACHE_CATALOGO);
    if (guardado) return texto_(guardado);

    const cuerpo = JSON.stringify(construirCatalogo_());
    if (cuerpo.length < 95000) cache.put(CACHE_CATALOGO, cuerpo, CACHE_SEGUNDOS);
    return texto_(cuerpo);
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'No se pudo leer el inventario.' });
  }
}

function doPost(e) {
  let datos;
  try {
    datos = JSON.parse(e.postData.contents);
  } catch (error) {
    return json_({ ok: false, error: 'Solicitud no válida.' });
  }
  if (!datos || datos.action !== 'pedido') return json_({ ok: false, error: 'Acción desconocida.' });

  // Un pedido a la vez: evita vender dos veces la última unidad.
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
  } catch (error) {
    return json_({ ok: false, error: 'Hay muchos pedidos en este momento. Inténtalo de nuevo.' });
  }
  try {
    return json_(registrarPedido_(datos));
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: 'No se pudo registrar el pedido. Inténtalo de nuevo.' });
  } finally {
    candado.releaseLock();
  }
}

/* ================================== Catálogo ================================== */

function construirCatalogo_() {
  const config = leerConfig_();
  const tasas = obtenerTasas_(config);
  const monedas = String(config.monedas || 'USD,VES').toUpperCase().split(',')
    .map((m) => m.trim())
    .filter((m) => MONEDAS.indexOf(m) !== -1 && (m !== 'EUR' || tasas.EUR));

  return {
    ok: true,
    actualizado: new Date().toISOString(),
    tienda: {
      nombre: String(config.nombre_tienda || 'ARMUX GROUP'),
      whatsapp: String(config.whatsapp || '').replace(/\D/g, ''),
      stockBajo: entero_(config.stock_bajo, 5),
      mostrarAgotados: si_(config.mostrar_agotados, true),
    },
    tasas: tasas,
    impuestos: leerImpuestos_(config),
    monedas: monedas.length ? monedas : ['USD', 'VES'],
    pagos: leerPagos_(),
    entregas: leerEntregas_(),
    productos: leerProductos_().filter((p) => p.estado !== 'Oculto').map((p) => ({
      sku: p.sku,
      nombre: p.nombre,
      categoria: p.categoria,
      marca: p.marca,
      descripcion: p.descripcion,
      precioUsd: p.precioUsd,
      precioOfertaUsd: p.precioOfertaUsd,
      cantidad: p.cantidad,
      disponible: p.disponible,
      tallas: p.tallas,
      imagen: p.imagen,
      destacado: p.destacado,
    })),
  };
}

function leerImpuestos_(config) {
  return {
    ivaPorcentaje: numero_(config.iva_porcentaje, 16),
    preciosIncluyenIva: si_(config.precios_incluyen_iva, true),
    cobrarIgtf: si_(config.cobrar_igtf, false),
    igtfPorcentaje: numero_(config.igtf_porcentaje, 3),
  };
}

/** Lee una pestaña como lista de objetos {encabezado: valor}, con el número de fila en _fila. */
function leerTabla_(nombre) {
  const hoja = SpreadsheetApp.getActive().getSheetByName(nombre);
  if (!hoja) return [];
  const valores = hoja.getDataRange().getValues();
  if (valores.length < 2) return [];
  const encabezados = valores[0].map((h) => String(h).trim().toLowerCase());
  return valores.slice(1).map((fila, i) => {
    const objeto = { _fila: i + 2 };
    encabezados.forEach((h, c) => { if (h) objeto[h] = fila[c]; });
    return objeto;
  });
}

function leerConfig_() {
  const config = {};
  leerTabla_(HOJAS.config).forEach((fila) => {
    const clave = String(fila.clave || '').trim();
    if (clave) config[clave] = fila.valor;
  });
  return config;
}

function leerProductos_() {
  const vistos = {};
  return leerTabla_(HOJAS.productos).map((fila) => {
    const sku = String(fila.sku || '').trim();
    const nombre = String(fila.nombre || '').trim();
    const precio = numero_(fila.precio_usd, NaN);
    if (!sku || !nombre || !(precio >= 0) || vistos[sku]) return null; // fila incompleta o SKU repetido
    vistos[sku] = true;

    const oferta = numero_(fila.precio_oferta_usd, NaN);
    const cantidad = fila.cantidad === '' || fila.cantidad === null || fila.cantidad === undefined
      ? null
      : Math.max(0, Math.floor(numero_(fila.cantidad, 0)));
    const estado = ESTADOS.indexOf(String(fila.estado).trim()) !== -1 ? String(fila.estado).trim() : 'En stock';

    return {
      _fila: fila._fila,
      sku: sku,
      nombre: nombre,
      categoria: String(fila.categoria || '').trim() || 'General',
      marca: String(fila.marca || '').trim(),
      descripcion: String(fila.descripcion || '').trim(),
      precioUsd: redondear_(precio),
      precioOfertaUsd: oferta > 0 && oferta < precio ? redondear_(oferta) : null,
      cantidad: cantidad,
      estado: estado,
      disponible: estado === 'En stock' && (cantidad === null || cantidad > 0),
      tallas: String(fila.tallas || '').split(',').map((t) => t.trim()).filter(String),
      imagen: imagenPublica_(String(fila.imagen_url || '').trim()),
      destacado: fila.destacado === true || si_(fila.destacado, false),
    };
  }).filter(Boolean);
}

function leerPagos_() {
  return leerTabla_(HOJAS.pagos)
    .filter((f) => String(f.id || '').trim() && String(f.nombre || '').trim() && f.activo !== false && si_(f.activo, true))
    .map((f) => ({
      id: String(f.id).trim(),
      nombre: String(f.nombre).trim(),
      moneda: MONEDAS.indexOf(String(f.moneda).trim().toUpperCase()) !== -1 ? String(f.moneda).trim().toUpperCase() : 'USD',
      aplicaIgtf: f.aplica_igtf === true || si_(f.aplica_igtf, false),
      instrucciones: String(f.instrucciones || '').trim(),
    }));
}

function leerEntregas_() {
  return leerTabla_(HOJAS.entregas)
    .filter((f) => String(f.id || '').trim() && String(f.nombre || '').trim() && f.activo !== false && si_(f.activo, true))
    .map((f) => ({
      id: String(f.id).trim(),
      nombre: String(f.nombre).trim(),
      costoUsd: Math.max(0, redondear_(numero_(f.costo_usd, 0))),
      requiereDireccion: f.requiere_direccion === true || si_(f.requiere_direccion, false),
      detalle: String(f.detalle || '').trim(),
    }));
}

/** Convierte un enlace de Google Drive en una URL que se puede mostrar como imagen. */
function imagenPublica_(url) {
  if (!url) return '';
  const drive = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if (drive) return 'https://lh3.googleusercontent.com/d/' + drive[1] + '=w1000';
  return /^https:\/\//i.test(url) ? url : '';
}

/* =================================== Tasas =================================== */

/**
 * Bolívares por dólar. En modo AUTO consulta la tasa oficial del BCV (con respaldo)
 * y la guarda 30 minutos; si todo falla usa la última conocida o la manual.
 */
function obtenerTasas_(config) {
  const usdt = numero_(config.usdt_por_usd, 1) > 0 ? numero_(config.usdt_por_usd, 1) : 1;
  const manual = numero_(config.tasa_bs_manual, 0);
  const modo = String(config.tasa_modo || 'AUTO').trim().toUpperCase();

  if (modo === 'MANUAL' && manual > 0) {
    return { VES: manual, EUR: null, USDT: usdt, fuente: 'Tasa manual', fecha: new Date().toISOString() };
  }

  const propiedades = PropertiesService.getScriptProperties();
  let guardada = null;
  try { guardada = JSON.parse(propiedades.getProperty('tasas') || 'null'); } catch (error) { guardada = null; }

  const vigente = guardada && (Date.now() - guardada.ts) < TASA_MINUTOS * 60 * 1000;
  if (!vigente) {
    const nueva = consultarTasaOficial_();
    if (nueva) {
      guardada = { usd: nueva.usd, eur: nueva.eur, fuente: nueva.fuente, ts: Date.now() };
      propiedades.setProperty('tasas', JSON.stringify(guardada));
      anotarTasa_(guardada);
    }
  }

  if (guardada && guardada.usd > 0) {
    return {
      VES: guardada.usd,
      EUR: guardada.eur > 0 ? redondear_(guardada.usd / guardada.eur, 6) : null,
      USDT: usdt,
      fuente: guardada.fuente,
      fecha: new Date(guardada.ts).toISOString(),
    };
  }
  if (manual > 0) {
    return { VES: manual, EUR: null, USDT: usdt, fuente: 'Tasa manual', fecha: new Date().toISOString() };
  }
  throw new Error('No hay tasa disponible: escribe tasa_bs_manual en Configuración.');
}

function consultarTasaOficial_() {
  let usd = 0;
  let eur = 0;
  let fuente = '';

  const leer = (url) => {
    try {
      const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      return r.getResponseCode() === 200 ? JSON.parse(r.getContentText()) : null;
    } catch (error) {
      return null;
    }
  };

  const dolarApi = leer('https://ve.dolarapi.com/v1/dolares/oficial');
  if (dolarApi) {
    usd = numero_(dolarApi.promedio, 0) || numero_(dolarApi.venta, 0) || numero_(dolarApi.compra, 0);
    if (usd > 1) fuente = 'Tasa BCV';
  }

  const bcvToday = leer('https://bcv.today/api/rate.json');
  if (bcvToday) {
    if (!(usd > 1) && numero_(bcvToday.USD, 0) > 1) { usd = numero_(bcvToday.USD, 0); fuente = 'Tasa BCV'; }
    if (numero_(bcvToday.EUR, 0) > 1) eur = numero_(bcvToday.EUR, 0);
  }

  return usd > 1 ? { usd: usd, eur: eur, fuente: fuente } : null;
}

/** Deja la tasa leída a la vista en la pestaña Configuración. */
function anotarTasa_(tasa) {
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJAS.config);
  if (!hoja) return;
  const claves = hoja.getDataRange().getValues().map((fila) => String(fila[0]).trim());
  const escribir = (clave, valor) => {
    const i = claves.indexOf(clave);
    if (i > 0) hoja.getRange(i + 1, 2).setValue(valor);
  };
  escribir('tasa_bs_actual', tasa.usd);
  escribir('tasa_eur_bs_actual', tasa.eur || '');
  escribir('tasa_fuente', tasa.fuente);
  escribir('tasa_fecha', new Date(tasa.ts));
}

/* ================================== Pedidos ================================== */

function registrarPedido_(datos) {
  const cliente = datos.cliente || {};
  const nombre = limpio_(cliente.nombre, 120);
  const telefono = limpio_(cliente.telefono, 30);
  if (!nombre || !telefono) return { ok: false, error: 'Faltan el nombre o el teléfono.', agotados: [] };

  const pedidos = Array.isArray(datos.items) ? datos.items.slice(0, 60) : [];
  if (!pedidos.length) return { ok: false, error: 'El pedido no tiene productos.', agotados: [] };

  const config = leerConfig_();
  const pago = leerPagos_().filter((p) => p.id === datos.pagoId)[0];
  const entrega = leerEntregas_().filter((x) => x.id === datos.entregaId)[0];
  if (!pago) return { ok: false, error: 'Ese método de pago ya no está disponible.', agotados: [] };
  if (!entrega) return { ok: false, error: 'Ese método de entrega ya no está disponible.', agotados: [] };

  const direccion = limpio_(cliente.direccion, 300);
  if (entrega.requiereDireccion && !direccion) {
    return { ok: false, error: 'Falta la dirección de entrega.', agotados: [] };
  }

  // Se agrupa por SKU para comparar contra el stock real de la hoja en este instante.
  const productos = {};
  leerProductos_().forEach((p) => { productos[p.sku] = p; });
  const porSku = {};
  const lineas = [];
  const agotados = [];

  pedidos.forEach((item) => {
    const sku = String((item && item.sku) || '').trim();
    const cantidad = Math.floor(Number(item && item.cantidad));
    const producto = productos[sku];
    if (!producto || !(cantidad > 0) || cantidad > 9999) { if (sku) agotados.push(sku); return; }
    const talla = limpio_(item.talla, 20);
    if (producto.tallas.length && producto.tallas.indexOf(talla) === -1) { agotados.push(sku); return; }
    porSku[sku] = (porSku[sku] || 0) + cantidad;
    lineas.push({ producto: producto, cantidad: cantidad, talla: talla });
  });

  Object.keys(porSku).forEach((sku) => {
    const p = productos[sku];
    if (!p.disponible || (p.cantidad !== null && porSku[sku] > p.cantidad)) agotados.push(sku);
  });
  if (agotados.length) {
    return {
      ok: false,
      error: 'Algunos productos se agotaron o no tienen unidades suficientes. Revisa tu carrito.',
      agotados: agotados.filter((sku, i) => agotados.indexOf(sku) === i),
    };
  }

  const tasas = obtenerTasas_(config);
  const totales = calcularTotales_(
    lineas.map((l) => ({ unitUsd: l.producto.precioOfertaUsd !== null ? l.producto.precioOfertaUsd : l.producto.precioUsd, cantidad: l.cantidad })),
    leerImpuestos_(config), pago, entrega);

  const ss = SpreadsheetApp.getActive();
  const hojaPedidos = ss.getSheetByName(HOJAS.pedidos);
  const ahora = new Date();
  const numero = 'AG-' + Utilities.formatDate(ahora, ss.getSpreadsheetTimeZone(), 'yyMMdd') + '-' +
    ('000' + hojaPedidos.getLastRow()).slice(-4);

  hojaPedidos.appendRow([
    numero, ahora, 'Nuevo', nombre, telefono, limpio_(cliente.documento, 30), entrega.nombre, direccion, pago.nombre,
    lineas.map((l) => l.cantidad + ' × ' + l.producto.nombre + (l.talla ? ' (talla ' + l.talla + ')' : '') + ' [' + l.producto.sku + ']').join('\n'),
    totales.subtotalUsd, totales.ivaUsd, totales.envioUsd, totales.igtfUsd, totales.totalUsd,
    tasas.VES, redondear_(totales.totalUsd * tasas.VES), limpio_(cliente.notas, 500),
  ]);

  if (si_(config.descontar_stock, true)) {
    const hojaProductos = ss.getSheetByName(HOJAS.productos);
    const colCantidad = COLS_PRODUCTOS.indexOf('cantidad') + 1;
    const colEstado = COLS_PRODUCTOS.indexOf('estado') + 1;
    Object.keys(porSku).forEach((sku) => {
      const p = productos[sku];
      if (p.cantidad === null) return;
      const restante = p.cantidad - porSku[sku];
      hojaProductos.getRange(p._fila, colCantidad).setValue(restante);
      if (restante <= 0) hojaProductos.getRange(p._fila, colEstado).setValue('Agotado');
    });
  }

  limpiarCache_();
  return {
    ok: true,
    numero: numero,
    totalUsd: totales.totalUsd,
    totalBs: redondear_(totales.totalUsd * tasas.VES),
    tasaBs: tasas.VES,
  };
}

/** Misma regla que src/lib/pricing.ts en la web. Si cambias una, cambia la otra. */
function calcularTotales_(lineas, impuestos, pago, entrega) {
  const subtotalUsd = redondear_(lineas.reduce((suma, l) => suma + l.unitUsd * l.cantidad, 0));
  const ivaUsd = impuestos.preciosIncluyenIva ? 0 : redondear_(subtotalUsd * impuestos.ivaPorcentaje / 100);
  const envioUsd = redondear_(entrega ? entrega.costoUsd : 0);
  const base = subtotalUsd + ivaUsd + envioUsd;
  const igtfUsd = impuestos.cobrarIgtf && pago && pago.aplicaIgtf ? redondear_(base * impuestos.igtfPorcentaje / 100) : 0;
  return { subtotalUsd: subtotalUsd, ivaUsd: ivaUsd, envioUsd: envioUsd, igtfUsd: igtfUsd, totalUsd: redondear_(base + igtfUsd) };
}

/* ================================= Utilidades ================================= */

function json_(objeto) {
  return texto_(JSON.stringify(objeto));
}

function texto_(cuerpo) {
  return ContentService.createTextOutput(cuerpo).setMimeType(ContentService.MimeType.JSON);
}

function limpiarCache_() {
  CacheService.getScriptCache().remove(CACHE_CATALOGO);
}

/** Acepta 12.5, "12,5", "1.234,56" y devuelve número; si no se puede, el valor por defecto. */
function numero_(valor, porDefecto) {
  if (typeof valor === 'number') return isFinite(valor) ? valor : porDefecto;
  let texto = String(valor === null || valor === undefined ? '' : valor).trim().replace(/[^\d.,-]/g, '');
  if (!texto) return porDefecto;
  if (texto.indexOf(',') !== -1) texto = texto.replace(/\./g, '').replace(',', '.');
  const n = Number(texto);
  return isFinite(n) ? n : porDefecto;
}

function entero_(valor, porDefecto) {
  return Math.max(0, Math.floor(numero_(valor, porDefecto)));
}

function si_(valor, porDefecto) {
  if (valor === true || valor === false) return valor;
  const texto = String(valor === null || valor === undefined ? '' : valor).trim().toUpperCase();
  if (!texto) return porDefecto;
  return ['SI', 'SÍ', 'S', 'TRUE', 'VERDADERO', '1', 'X'].indexOf(texto) !== -1;
}

function redondear_(valor, decimales) {
  const factor = Math.pow(10, decimales === undefined ? 2 : decimales);
  return Math.round((valor + Number.EPSILON) * factor) / factor;
}

/** Recorta el texto y evita que alguien escriba fórmulas en la hoja desde el formulario. */
function limpio_(valor, maximo) {
  const texto = String(valor === null || valor === undefined ? '' : valor).trim().slice(0, maximo);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}
