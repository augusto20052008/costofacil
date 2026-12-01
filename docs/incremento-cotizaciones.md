# Primer incremento de CostoFácil

La entrega permite guardar un borrador de cotización, finalizarlo y preparar el mensaje de WhatsApp. El mismo flujo usa ejemplos en la demo y Supabase Auth con PostgreSQL en el piloto. En el piloto se necesita una cuenta de taller creada por el administrador. La referencia funcional completa sigue siendo [CostoFácil en Make](https://www.figma.com/make/LnAlniX1ToX9Cca5ut13mY).

## Demostración

Con Node.js 24 LTS, ejecutar `npm ci` y luego `npm run dev -- --mode demo`. Vite indica la URL local. Para construir la versión de presentación, ejecutar `npm run build:demo`. La demo muestra «Datos de ejemplo» y guarda datos ficticios en el navegador.

1. En **Mis productos**, abrir **Cotizar** para **Mesa de comedor**. Mostrar el costo de **$142,70**, el precio de **$185,51** con 30 % sobre el costo y la ganancia estimada de **$42,81**. Probar 40 % y volver a 30 %.
2. Guardar el borrador, recargar y continuar desde Cotizaciones. Revisar el precio y guardar la cotización. Mostrar que queda una sola entrada.
3. Preparar el mensaje y confirmar **$185,51** en la vista previa. El número de WhatsApp es opcional y se usa para abrir el chat en ese momento. El usuario controla el envío.
4. Abrir **Ver cotización para el cliente** y usar **Imprimir o guardar PDF**. El documento muestra la referencia, la fecha, la descripción y el precio. Volver y duplicar la cotización para corregirla. Guardar la copia como borrador y comprobar en el historial que la cotización anterior conserva su precio.
5. Para demostrar la sincronización, usar el entorno de piloto con dos dispositivos o sesiones separadas. Guardar el borrador en uno y abrir la misma cotización en el otro.

## Arquitectura

- **Interfaz adaptable.** React y TypeScript en una sola web. El catálogo guarda fichas reutilizables. Al iniciar una cotización se copia el contenido de la ficha.
- **Cálculo.** TypeScript anticipa el resultado en pantalla. PostgreSQL valida entradas y calcula los importes que quedan guardados. Se aceptan cantidades con hasta tres decimales y porcentajes e importes con hasta dos. Se redondea cada partida en centavos y se redondea el recargo una vez.
- **Persistencia.** El adaptador demo usa almacenamiento del navegador. El adaptador del piloto usa Supabase. PostgreSQL guarda el borrador y la cotización final en el mismo registro, con un identificador estable y una revisión para detectar ediciones concurrentes. Al finalizar, se bloquea la versión y se conservan las partidas y los totales. Una corrección posterior requerirá emitir otra cotización.
- **Límite de acceso.** Supabase Auth identifica al dueño. PostgreSQL autoriza según el dueño y el espacio. Los espacios se crean al iniciar por primera vez. La interfaz del primer incremento abre Negocio.

## Fallos encontrados y resueltos

- El HTML anterior aceptaba entradas parciales como `12abc`. El editor y PostgreSQL ahora rechazan importes que incumplen el formato. Las pruebas comparan los totales de ambos cálculos.
- Copiar o abrir WhatsApp podía registrar una cotización. Ahora la escritura ocurre al guardar. El mensaje toma el precio de la versión guardada y solo incluye datos para el cliente.
- El almacenamiento del navegador impedía abrir una cotización en otra sesión. En el modo piloto, el guardado usa una transacción y una clave única por espacio y cotización. Un reintento con el mismo contenido devuelve el mismo registro. Una escritura con una revisión obsoleta y contenido distinto se rechaza.
- Filtrar en la interfaz por usuario o espacio habría dejado abierta la API. Las vistas leen con los permisos del usuario y las políticas por fila. Las funciones de escritura comprueban identidad, propietario y tipo de espacio. Los permisos de escritura directa y el acceso anónimo están revocados. La clave foránea compuesta impide enlazar una ficha de otro espacio.
- Una clave privilegiada en una variable `VITE_` podría terminar en el JavaScript distribuido. La compilación valida la configuración antes de generar el archivo. Los encabezados de Cloudflare Pages limitan scripts, conexiones, permisos del navegador y uso en marcos.

## Verificación del incremento

- Pasaron 17 pruebas de cálculo, configuración y reglas de PostgreSQL, y ocho pruebas de navegador con Chromium. Se comprobó el editor a 360, 390, 768 y 1440 px. `npm audit` no reportó vulnerabilidades conocidas en las dependencias instaladas.
- La API y Auth de Supabase local pasaron la prueba de dos sesiones. El móvil emulado guardó el borrador y el escritorio lo abrió y finalizó. El servidor aceptó la escritura, el navegador perdió la respuesta y el reintento devolvió el mismo ID. La segunda cuenta recibió una lista vacía al consultar la cotización y un rechazo al intentar guardarla. También se rechazó la escritura desde Personal.

## Configurar el piloto

1. Aplicar la [primera migración](../supabase/migrations/202611260001_quotations.sql) a un proyecto Supabase de pruebas. Mantener `public` como esquema expuesto para este flujo y crear dos usuarios de pruebas en Auth. Habilitar el acceso con correo y desactivar el registro público durante el piloto.
2. Copiar `.env.example` a `.env.local` y configurar la URL de Supabase y su clave publicable. Para el entorno de presentación usar `npm run build` y servir `dist` por HTTPS. `public/_headers` se copia a `dist` y Cloudflare Pages lo aplica al publicar. En otro alojamiento, configurar encabezados equivalentes. Si se usa un dominio personalizado para Supabase, añadir su origen a `connect-src`.
3. Con Docker disponible, se puede iniciar Supabase local desde este repositorio con `npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor`. El proyecto local usa el puerto de API 54371. `npx supabase start` aplica las migraciones al inicializar la base.
4. Para repetir la verificación con dos sesiones, ejecutar `npm run test:pilot` con Chromium de Playwright instalado. Además de la URL y la clave publicable de Supabase, exportar `COSTOFACIL_TEST_URL` y las credenciales de dos cuentas de prueba como `COSTOFACIL_TEST_A_EMAIL`, `COSTOFACIL_TEST_A_PASSWORD`, `COSTOFACIL_TEST_B_EMAIL` y `COSTOFACIL_TEST_B_PASSWORD`. La prueba crea registros ficticios y comprueba la API y la apertura por enlace. Usar un entorno de pruebas.

## Antes de entregar datos reales

- Publicar un entorno de piloto HTTPS y repetir el recorrido con un celular físico y una PC. Completar cinco pruebas observadas con personas de talleres y registrar dispositivo, tiempo, importe, ayuda y punto de bloqueo. La meta inicial es cuatro de cinco sin ayuda y el importe correcto en cada mensaje preparado.
- Definir la recuperación de cuenta y el procedimiento de copia y restauración de la base para el piloto. Revisar expiración de sesión y pérdida de conectividad en los dispositivos que usarán los talleres. Si se interrumpe una escritura, la sesión mantiene la edición para reintentar. El borrador guardado en PostgreSQL se puede reabrir al volver a entrar.
- Después del piloto de cotizaciones, incorporar aceptación, pedido y anticipo. Una mesa aceptada por **$185,51** con anticipo de **$80,00** debe generar un cobro y dejar **$105,51** pendientes, incluso tras reintentar. Cuotas y movimientos siguen los casos del plan de producto.

Para ese incremento, el pedido referenciará la cotización final y tendrá una restricción de unicidad por cotización aceptada. El registro de un cobro y su movimiento de cuenta deben confirmarse en una sola transacción. Derivar el saldo por cobrar de los cobros vigentes y registrar las correcciones con su propio movimiento y referencia al original.

Referencias técnicas [Seguridad de datos en Supabase](https://supabase.com/docs/guides/database/secure-data) · [Funciones de PostgreSQL en Supabase](https://supabase.com/docs/guides/database/functions) · [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)
