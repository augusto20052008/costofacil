# CostoFácil

CostoFácil es una aplicación para negocios pequeños que trabajan por encargo: talleres de carpintería y mecánica, pastelerías y pequeñas operaciones mineras de Loja y la región sur del Ecuador. Les ayuda a saber cuánto les cuesta un trabajo, cuánto cobrar y a dejar lista la cotización para enviarla por WhatsApp. El siguiente paso es llevar los gastos y los pagos del negocio.

El proyecto nace en la asignatura Emprendimiento de Base Tecnológica II de la UTPL (paralelo B). Empezamos con talleres de carpintería y, en las entrevistas, el mismo problema apareció en un taller mecánico, una pastelería y una concesión minera: todos sacan precios o llevan sus gastos a mano y pierden dinero por lo que se les escapa.

## Estado

| Pieza | Dónde está | Estado |
| --- | --- | --- |
| Prototipo navegable (3 pantallas, versiones 1 y 2) | [Figma](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL) | Corregido con la prueba del hackathon y la revisión del MVP |
| Prototipo ampliado (cotización y control financiero) | [Figma Make](https://www.figma.com/make/LnAlniX1ToX9Cca5ut13mY/CostoF%C3%A1cil-%C2%B7-Cotizaci%C3%B3n-y-control-financiero) | Referencia para el frontend |
| MVP del Hito 1 (Flutter web) | [Netlify](https://regal-hotteok-51fc88.netlify.app/) | Publicado |
| Versión web con cuentas (este repositorio) | React, TypeScript, Vite y Supabase | En desarrollo |

Este repositorio contiene la versión web que tomará el frontend del prototipo de Figma Make y guardará los datos en Supabase, para que cada negocio vea lo mismo en la computadora y en el celular.

## Qué hace hoy

- Catálogo de productos con plantillas y precios base editables.
- Editor de costos: materiales, mano de obra y otros gastos, con el total en vivo.
- Borradores que se pueden retomar.
- Precio sugerido con la ganancia calculada sobre el costo.
- Cotización guardada que conserva su precio aunque después cambie la ficha del producto.
- Mensaje para WhatsApp (con número de Ecuador opcional) y vista para imprimir o guardar en PDF.
- Duplicar una cotización para ajustar la copia.

## Ejecutar

Con Node.js 22 o superior:

```bash
npm ci
npm run dev -- --mode demo   # datos de ejemplo guardados en el navegador
```

Abre la dirección que muestra Vite y cotiza la **Mesa de comedor**.

Para usar Supabase, copia `.env.example` a `.env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (solo la clave publicable; la clave secreta nunca va en el frontend). La migración está en `supabase/migrations`.

## Verificar

```bash
npm run build       # comprobación de tipos y compilación
npm test            # pruebas del cálculo y de la configuración (Vitest)
npm run test:e2e    # recorrido completo en navegador (Playwright)
```

GitHub Actions corre estas mismas verificaciones en cada cambio (`.github/workflows/verify.yml`).

## Estructura

```
src/domain/       cálculo de costos, precio, redondeo y mensaje de WhatsApp
src/data/         datos de ejemplo, almacenamiento local y conexión con Supabase
src/ui/           pantallas: catálogo, editor, detalle de la cotización
supabase/         esquema, políticas por fila y funciones de escritura
tests/            pruebas unitarias y de navegador
docs/             plan de producto, guía de Figma Make y notas del incremento
prototipo-make/   prototipo móvil en HTML usado como referencia
```

## Reglas para las cifras

Los importes se guardan en centavos y cada partida se redondea por separado. En la mesa de ejemplo: materiales USD 92,70, mano de obra USD 42,00 y otros gastos USD 8,00, un costo de USD 142,70. Con 30 % sobre el costo, el precio sugerido es USD 185,51 y la ganancia, USD 42,81. El porcentaje siempre se aplica al costo; si algún día se muestra margen sobre el precio de venta, tendrá su propio nombre y fórmula.

## Lo que sigue

1. Pasar el frontend del prototipo de Figma Make a este repositorio y publicar la versión con cuentas.
2. Plantillas por tipo de negocio (carpintería, mecánica, pastelería, minería) y extras que se agregan a una cotización ya hecha.
3. Control financiero: gastos por pedido o por equipo, pagos pendientes con recordatorio y resumen del mes. Viene de lo que nos pidieron el mecánico y los dirigentes mineros.

Más detalle en [docs/plan-producto.md](docs/plan-producto.md) y [docs/incremento-cotizaciones.md](docs/incremento-cotizaciones.md).

## Equipo

Diana Bermeo, Génesis Gonzáles y Augusto Dávila · Emprendimiento de Base Tecnológica II · UTPL · Mgtr. Jorge Luis Feijo Zaruma.
