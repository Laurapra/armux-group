# Conectar la hoja de Google (10 minutos, una sola vez)

## 1. Crear la hoja

1. Entra a [sheets.new](https://sheets.new) con la cuenta de Google de ARMUX y ponle nombre, por ejemplo **ARMUX – Inventario**.
2. Menú **Extensiones → Apps Script**.
3. Borra lo que haya, pega todo el contenido de `Code.gs` y guarda.
4. Arriba, elige la función **configurarHoja** y pulsa **Ejecutar**. Google pedirá permisos la primera vez: acéptalos.
5. Vuelve a la hoja. Ya tiene las pestañas **Productos, Configuración, Pagos, Entregas y Pedidos**, con ejemplos, y un menú **ARMUX**.

## 2. Publicar la API

1. En Apps Script: **Implementar → Nueva implementación → tipo Aplicación web**.
2. **Ejecutar como:** Yo · **Quién tiene acceso:** Cualquier usuario.
3. Pulsa **Implementar** y copia la URL que termina en `/exec`.
4. En el proyecto web, copia `.env.example` como `.env` y pega la URL:
   ```
   VITE_SHEETS_API_URL=https://script.google.com/macros/s/XXXX/exec
   ```
5. Reinicia `npm run dev`. La etiqueta "Datos de ejemplo" desaparece y la tienda ya lee la hoja.

> Si más adelante cambias el código del script: **Implementar → Gestionar implementaciones → editar → Versión: Nueva versión**. Así la URL no cambia.

## 3. Uso diario (para quien maneja el inventario)

### Pestaña Productos
| Columna | Qué poner |
|---|---|
| `sku` | Referencia única. No se puede repetir. |
| `nombre`, `categoria`, `marca`, `descripcion` | Texto libre. Las categorías de la tienda salen de aquí. |
| `precio_usd` | Precio en dólares. |
| `precio_oferta_usd` | Opcional. Si es menor al precio, la tienda muestra la oferta. |
| `cantidad` | Unidades disponibles. Vacío = no se lleva conteo. |
| `estado` | **En stock**, **Agotado** u **Oculto** (no aparece en la tienda). |
| `tallas` | Opcional, separadas por coma: `38,39,40`. |
| `imagen_url` | Enlace a la foto. Sirve un enlace de Google Drive compartido como "cualquier persona con el enlace". |
| `destacado` | Casilla. Los marcados salen primero y en la página de inicio. |

- Para agotar algo: cambia `estado` a **Agotado**, o pon `cantidad` en 0 (el estado cambia solo).
- Para reponer: escribe la nueva cantidad; si estaba agotado vuelve a **En stock**.
- Los cambios se ven en la web en menos de un minuto, sin tocar nada más.

### Pestaña Configuración
- `whatsapp`: número con código de país, solo dígitos (ej. `584141234567`).
- `tasa_modo`: **AUTO** usa la tasa oficial del BCV y la renueva cada 30 minutos; **MANUAL** usa `tasa_bs_manual`.
- `tasa_bs_manual`: conviene tenerla escrita siempre, como respaldo si la consulta automática falla.
- `precios_incluyen_iva`, `iva_porcentaje`, `cobrar_igtf`, `igtf_porcentaje`: cómo se arman los totales.
- `descontar_stock`: si está en SI, cada pedido resta unidades automáticamente.

### Pestañas Pagos y Entregas
Cada fila es una opción del checkout. Desmarca `activo` para quitarla. En Pagos, `aplica_igtf` indica a qué métodos se les suma el IGTF cuando `cobrar_igtf` está en SI.

### Pestaña Pedidos
Cada pedido de la web queda aquí con número, cliente, productos, totales en USD y Bs. y la tasa aplicada. La columna `estado` es para que la uses como quieras (Nuevo, Pagado, Entregado…).

## Cómo se calculan los precios

- Todo se guarda en **dólares**. La web convierte al mostrar:
  - **Bs.** = USD × tasa BCV del día
  - **EUR** = USD × (tasa BCV dólar ÷ tasa BCV euro)
  - **USDT** = USD × `usdt_por_usd`
- Total del pedido = subtotal + IVA (si los precios no lo incluyen) + entrega + IGTF (si aplica al método de pago).
- El total definitivo lo calcula el script con los precios y el stock de la hoja en ese instante, no el navegador.
