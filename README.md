# CostoFácil

CostoFácil ayuda a los talleres pequeños de carpintería de Loja a calcular cuánto les cuesta fabricar un mueble, fijar un precio y preparar una cotización para WhatsApp. Después de la venta, la misma aplicación podrá ayudarles a cobrar, registrar lo que gastaron y saber qué pagos tienen pendientes. El negocio es el espacio inicial. El control personal se incorpora como un espacio independiente.

La primera entrega web implementa productos, borradores, cotizaciones guardadas y la preparación del mensaje para WhatsApp. Consulta el [guion de demostración, la arquitectura y la configuración de Supabase](docs/incremento-cotizaciones.md). El [plan de producto](docs/plan-producto.md) y la [guía de Figma Make](docs/figma-make.md) describen los recorridos siguientes.

## Ejecutar la demo

Con Node.js 24 LTS, ejecutar `npm ci` y `npm run dev -- --mode demo`. Abrir la URL que muestre Vite y cotizar la **Mesa de comedor**. Los ejemplos se guardan en el navegador.

Para verificar el proyecto, ejecutar `npm run build`, `npm test` y `npm run test:e2e`. Para la última prueba, instalar Chromium con `npx playwright install chromium`.

## Qué revisamos

- **Figma Design.** El archivo tiene tres pantallas móviles de 390 × 844, un diálogo de confirmación y una lámina de identidad visual. La jerarquía funciona para la demo: buscador de productos, costo visible al editar y precio dominante al cotizar. La confirmación actual dice que el cliente recibió la cotización. En el siguiente prototipo, abrir WhatsApp confirma únicamente que el mensaje quedó preparado. [Diseño existente](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL)
- **CostoFácil en HTML.** El flujo funciona con productos de ejemplo, edición de costos, cálculo, guardado local y enlace de WhatsApp. En un navegador limpio verifiqué el costo de $142,70, el precio de $185,51 al 30 %, el recálculo a $199,78 al 40 %, el texto del enlace y la persistencia del producto al recargar. El historial actual se genera al abrir WhatsApp o copiar el mensaje. Sirve como respaldo técnico para la demo y como referencia para portar las fórmulas.
- **Control Financiero 0.3.0.** El ejecutable de Windows tiene código fuente disponible. Usa React, TypeScript, Vite, Tailwind, Tauri y SQLite. Ya resuelve espacios Personal/Negocio, ingresos, gastos y transferencias, estadísticas por período y categoría, cuentas y tarjetas, pagos recurrentes y cuotas, y avisos de Windows. Revisé Inicio, Movimientos, Pagos programados, Mi patrimonio y Análisis en la versión de navegador, que usa SQLite en memoria con datos de ejemplo. Los avisos nativos dependen de Tauri y de que la aplicación esté ejecutándose. Pasaron la comprobación de tipos y las 84 pruebas existentes.
- **Evidencia UTPL.** La ficha de mercado de la carpeta identifica sus tres frases como simuladas. La Parte 1 también marca sus cinco filas como reconstrucciones ilustrativas, y la tabla de pruebas de la Parte 3 del portafolio disponible está en blanco. Estos materiales sirven para entender la hipótesis. Para presentar evidencia o resultados, se necesitan los registros originales verificables del equipo o pruebas nuevas. La ficha indica paralelo A y el aviso de la demo indica B. Usar B para el Hito 1 y corregir la ficha tras confirmar el dato del equipo.

## Alcance y orden

1. **Hito 1 · Cotizar de principio a fin.** Abrir un producto guardado, ajustar costos, elegir el porcentaje de ganancia sobre el costo, guardar la cotización y preparar el mensaje para WhatsApp. Ejecutar el recorrido en la [demo web](docs/incremento-cotizaciones.md#demostración).
2. **Ventas y resultados del taller.** Registrar que el cliente aceptó la cotización, crear un pedido, apuntar cobros y asociar gastos reales. Mostrar qué cotizaciones están abiertas, cuánto falta por cobrar, cuánto entró y salió durante el mes y en qué se gastó. Incorporar la actualización de precios de materiales después de revisar los resultados de uso y conservar los precios históricos de las cotizaciones ya guardadas.
3. **Cuentas, tarjetas, cuotas y espacio personal.** Agregar caja, banco y tarjeta con saldos iniciales y movimientos manuales. En tarjetas de crédito mostrar por separado cupo, deuda, cupo disponible, últimos cuatro dígitos y fechas de corte y pago. Para una máquina financiada, mostrar plan de cuotas, próximo vencimiento, cuotas pagadas y saldo pendiente. Registrar el pago desde el aviso y actualizar la cuenta y el compromiso en una sola operación. Habilitar Personal y Negocio como espacios que se consultan por separado.
4. **Recordatorios fuera de la app.** Entregar primero una sección de pagos próximos y atrasados dentro de la app. Priorizar después avisos por correo o Web Push según las pruebas. Web Push necesita permisos, suscripciones y un envío programado desde el servidor. En iPhone y iPad, el flujo de WebKit requiere añadir la aplicación a la pantalla de inicio y solicitar permiso a partir de una acción del usuario. [WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)

## Reglas para las cifras

- **Cotización.** Guardar los importes en centavos y fijar una regla de redondeo por línea. La mesa de ejemplo suma $92,70 de materiales, $42,00 de mano de obra y $8,00 de otros gastos. Un 30 % sobre $142,70 da $185,51 a cobrar y $42,81 de ganancia estimada. Ese 30 % se aplica al costo. Si se muestra margen sobre el precio de venta, usar su propio nombre y fórmula.
- **Pedido y cobros.** Al guardar la cotización, conservar una copia de sus cantidades, precios y totales. Aceptarla crea el pedido. Un anticipo o un abono genera un ingreso de caja con su fecha y cuenta. Si se cobran $80,00 de un pedido de $185,51, quedan $105,51 por cobrar. Al cerrar el pedido, calcular la ganancia real a partir de su precio final y los costos reales atribuibles. Mostrar los costos pendientes de registrar si aún falta completar el pedido.
- **Resumen mensual.** Mostrar entradas, salidas y flujo de caja por espacio. Para descontar del resultado del taller solo lo que corresponde, distinguir gastos operativos, inversiones, pagos de deuda y transferencias. Un pago de una tarjeta con dinero del banco mueve balances. La compra con esa tarjeta es la que se clasifica como gasto. Registrar cada cobro o cuota una sola vez aunque se reintente la operación.

## Herramientas de implementación

- **Figma Design y Figma Make.** Usar los frames actuales para la marca y el recorrido móvil. Probar primero la pantalla de productos, los costos y el precio en Make con datos de ejemplo. Añadir la variante amplia con los mismos componentes. [Documentación de Figma Make](https://help.figma.com/hc/en-us/articles/31304412302231-Explore-Figma-Make)
- **React, TypeScript, Vite y Tailwind.** Es el stack que el equipo ya conoce. Una web adaptable permite probar en computadora y celular desde un enlace. Incorporar instalación como PWA con manifest, iconos y HTTPS. Validar Android e iPhone por separado. Si se necesita uso sin conexión, definir desde el servicio de datos qué se puede leer o editar y cómo se sincronizan los cambios. [Instalación de aplicaciones web](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
- **Supabase Auth y PostgreSQL.** Productos, borradores y cotizaciones se guardan por usuario y espacio al configurar Supabase. Las políticas por fila, las funciones de escritura y las restricciones entre tablas aplican el aislamiento. Pedidos, movimientos y cuentas se incorporarán después. [Políticas de acceso por fila en Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)
- **GitHub y Cloudflare Pages.** El repositorio de CostoFácil contiene la implementación y la migración. Para el piloto, Cloudflare Pages puede publicar el resultado de `npm run build` desde `dist`. Make sigue como referencia para los recorridos en prototipo. [Cloudflare Pages para React](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/)

### Qué trasladar desde Control Financiero

- **Primero, lógica pura.** Revisar los formatos y el parseo de dinero en `src/core/money.ts`. Para cuotas, tomar `src/core/schedule.ts` y sus casos de prueba: primer pago, fin de mes, última cuota de monto distinto, atraso y pagos previos. Adaptar el modelo a fechas locales de Ecuador y a la relación con pedidos y cuentas.
- **Después, patrones de interfaz.** El selector de espacio, la captura rápida y el filtro por período ofrecen una buena base. Usar las tarjetas de resumen, la lista de próximos pagos y el desglose de gastos por categoría con la marca de CostoFácil. Mantener una acción principal visible y un acceso rápido a cotizar.
- **Adaptación desde Control Financiero.** Su versión de escritorio consulta SQLite y usa seguridad local, respaldos y avisos de Windows. CostoFácil usa PostgreSQL y Auth para cotizaciones. Los avisos y la migración de datos de escritorio se evaluarán con el piloto.

## Demo por Zoom · Jueves 26 de noviembre de 2026

**15:00 a 17:00, hora de Ecuador continental.** Todos se conectan desde las 15:00, encienden la cámara y hablan durante su intervención. Augusto comparte pantalla con el MVP abierto. Ensayar pantalla y audio en la misma computadora. Reparto propuesto según las responsabilidades del equipo:

- **0:00–1:00 · Diana.** Presentar el taller, el momento en que le piden precio y los hallazgos sustentados por registros originales. La lista de cotejo asigna 2 puntos.
- **1:00–4:00 · Augusto.** Abrir «Mesa de comedor», revisar el costo, ajustar el porcentaje y preparar la cotización. Mostrar el precio, la confirmación y el mensaje de WhatsApp. La demo en vivo vale 3 puntos.
- **4:00–6:00 · Génesis.** Mostrar los resultados observados de cinco personas del segmento. Resumir cuántas completaron sin ayuda, los tiempos y el punto donde se trabaron. La prueba vale 2 puntos.
- **6:00–7:00 · Génesis y Augusto.** Mostrar un cambio concreto y la observación que lo justifica. Cuenta 1,5 puntos. La claridad, el tiempo y la participación de todo el equipo suman los últimos 1,5 puntos.
- **7:00–10:00 · Todo el equipo.** Preguntas.

### Prueba con cinco usuarios

Usar el mismo enlace y la misma consigna con cinco personas que coticen muebles en talleres. Empezar cada sesión con los datos de ejemplo reiniciados. La consigna puede ser «Un cliente te pide el precio de una mesa de seis puestos. Revisa cuánto cuesta prepararla, aplica 30 % de ganancia sobre el costo y deja lista la cotización para enviarla por WhatsApp». No hace falta enviar un mensaje real.

Registrar para cada sesión U1 a U5 el perfil, fecha, dispositivo, versión probada, si completó la tarea sin ayuda, tiempo, punto de bloqueo y una frase textual. La tarea se completa cuando la persona llega al mensaje preparado con el importe correcto. Si una sesión falta, dejar constancia de cuántas se realizaron. Para decidir la siguiente versión, priorizar el error que impida terminar o altere el importe, y luego la fricción que se repita. Como hipótesis para probar, aclarar «sobre el costo» si alguien confunde el porcentaje y acercar «Compartir» al precio si alguien no encuentra cómo terminar.

### Entregas

- **Jueves 26, hasta las 15:00.** Subir al EVA el PDF de apoyo con el enlace al MVP funcional, el enlace al video de respaldo de 60 a 90 segundos y las diapositivas. Preparar una diapositiva para el problema, una para ubicar la demo, una para los resultados y una para el cambio de la siguiente versión. Grabar el recorrido con los mismos datos y comprobar ambos enlaces en una ventana privada con el acceso previsto para el docente.
- **Domingo 29, hasta las 23:59.** Entregar el portafolio con partes 1 a 3 integradas y corregidas. Verificar citas originales, registro del hackathon si se recupera, resultados de las cinco pruebas, enlace al MVP, enlace al repositorio cuando esté publicado y secciones de empresa de la Parte 3. El BMC y el camino legal son entregables del portafolio.
