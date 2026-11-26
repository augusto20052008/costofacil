# Plan de producto e implementación

CostoFácil empieza por una tarea frecuente en talleres pequeños de Loja: reutilizar el presupuesto de un mueble, corregir sus costos y dar un precio. Después de que el cliente acepte, el taller puede registrar lo que cobró, lo que gastó y lo que aún queda por cobrar. Los mismos movimientos alimentan sus cuentas, estadísticas y pagos pendientes. Personal es un espacio de control financiero independiente de Negocio.

## Lo que existe y lo que falta

- **CostoFácil** ya tiene marca y tres vistas diseñadas, una calculadora HTML funcional, productos guardados y texto para WhatsApp. Faltan historial con estado, cotizaciones con costos congelados, clientes y pedidos, registro de anticipos y costos reales, y una vista de resultados que se pueda comprobar contra los movimientos. El diseño actual da por recibido el mensaje al abrir WhatsApp. En la siguiente versión se indica «Mensaje listo para WhatsApp» y se registra la aceptación explícitamente.
- **Control Financiero** ya tiene selector de espacios, captura rápida, estadísticas por período y categoría, saldos y tarjetas, cuotas y vencimientos. Se reutilizan la lógica de dinero y fechas, los casos de prueba de cuotas y los patrones de interfaz. En web hace falta una capa propia para guardar y sincronizar datos, verificar el acceso del usuario y programar recordatorios. Tauri, el archivo SQLite y el sistema de avisos de Windows dependen del escritorio.
- **Reglas aún por validar con talleres.** Qué gastos conviene cargar a cada pedido, cuándo registran un anticipo y qué anticipación necesitan para un aviso. La hipótesis inicial es que pueden clasificar un gasto en el momento y vincularlo al pedido cuando corresponde. Recoger los casos reales antes de incorporar inventario, depreciación, impuestos, comisiones o pagos integrados.

## Etapas y criterio de cierre

### 1. Cotización funcional en Figma Make

- **Inicio y catálogo.** Abrir en Negocio. La acción principal es «Nueva cotización». Desde Productos se puede buscar, crear, editar o duplicar una ficha. Las fichas sirven como plantillas reutilizables.
- **Editor.** Elegir una ficha o empezar en blanco. Agregar materiales con unidad, cantidad y precio unitario, horas con valor por hora y otros gastos con descripción. Mostrar costo por sección y total. Validar campos antes de continuar y conservar la edición al volver desde el precio.
- **Precio y cotizaciones.** Calcular el precio con 20 %, 30 %, 40 % o porcentaje propio aplicado al costo. Mostrar «Te cuesta», «Cobra» y «Ganancia estimada». Guardar una sola cotización con la versión de costos de ese momento. Permitir volver a abrirla y preparar o copiar su mensaje. El texto al cliente muestra el producto y el precio, con los costos reservados para el taller.
- **Listo para continuar** cuando el recorrido se completa sin ayuda desde el catálogo, las cifras coinciden con el caso de prueba y la cotización sigue disponible al recargar. Revisar móvil y escritorio antes de dedicar tiempo a más pantallas.

### 2. Ventas, gastos y resultados

- **Cotizaciones y pedidos.** Listar y filtrar por estado. Una cotización pasa de borrador a lista y luego se acepta o cancela mediante una acción. Aceptar una vez crea un pedido. Un pedido puede estar pendiente, en fabricación, entregado o cancelado. Mostrar el estado de cobro por separado.
- **Detalle de pedido.** Mostrar monto pactado, cobrado, pendiente y costos reales registrados. Registrar anticipos y abonos con fecha y cuenta. Asociar gastos de materiales, mano de obra u otros costos al pedido. La ganancia final se muestra al cerrar el pedido con los costos completos.
- **Inicio, Movimientos y Análisis.** Mostrar saldo en cuentas, ingresos y salidas del período, cuentas por cobrar y próximos pagos. Movimientos filtra por búsqueda, fecha, tipo, cuenta y categoría. Análisis ofrece un gráfico por categoría y una lista con los montos, siempre filtrados por el espacio activo.
- **Listo para continuar** cuando un anticipo aparece una sola vez en Movimientos, reduce el saldo por cobrar y cambia el saldo de la cuenta. Un costo asociado modifica el resultado del pedido y se puede rastrear hasta su registro. Una edición que cambie dinero pide confirmación y recalcula los totales.

### 3. Cuentas, tarjeta, cuotas y espacio personal

- **Cuentas.** Registrar caja, banco o tarjeta con saldos iniciales manuales. Para tarjeta de crédito, mostrar deuda, cupo, cupo disponible, corte y fecha de pago. Guardar un alias y opcionalmente los últimos cuatro dígitos. Las transferencias cuadran entre las dos cuentas sin entrar en ingresos o gastos del período.
- **Pagos y cuotas.** Crear un compromiso con nombre, fecha inicial, frecuencia, cantidad de cuotas y monto. Mostrar progreso, saldo y vencimientos. Incluir en Inicio los vencidos y los próximos a vencer. Al pagar, seleccionar la cuenta y registrar el movimiento una sola vez. Prever última cuota distinta y fechas de fin de mes al pasar al producto real.
- **Personal.** El selector cambia cuentas, movimientos, estadísticas y avisos. En Personal se puede registrar dinero y compromisos. Las cotizaciones y pedidos se muestran dentro de Negocio. Mantener el contexto visible al crear un movimiento y al confirmarlo.
- **Listo para continuar** si pagar una cuota de $100,00 reduce la deuda, baja el disponible en la cuenta de pago y añade un solo movimiento. El mismo escenario comprueba que Personal y Negocio mantienen cifras independientes.

### 4. Producto web y publicación

1. Exportar una referencia del prototipo y adoptar los componentes que pasen revisión. Mantener en GitHub la fuente del producto. Figma Make permite descargar código, y su envío directo a GitHub utiliza un repositorio propio y un flujo en una sola dirección. [Integración de Make con GitHub](https://help.figma.com/hc/en-us/articles/35463818346647-Push-from-Figma-Make-to-GitHub)
2. Crear la app adaptable con **React, TypeScript, Vite y Tailwind**. Separar cálculos, interfaz y persistencia. Usar Vitest para dinero y cuotas, y un recorrido de navegador para cotización, cobro y pago. Integrar **Supabase Auth y PostgreSQL** al pasar de datos de ejemplo a datos de usuarios. Entidades iniciales: espacios, productos, partidas de producto, cotizaciones y partidas de cotización. Después, pedidos, cuentas, movimientos y compromisos. Añadir migraciones versionadas, acceso por fila y operaciones transaccionales para aceptación, cobro y pago. Verificar con dos usuarios que sus datos no se mezclen. [Políticas por fila de Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)
3. Conectar el repositorio GitHub a **Cloudflare Pages**. Verificar `npm ci`, tipado, pruebas y `npm run build` antes de publicar `dist`. Probar una vista previa y después desplegar la rama estable. Incorporar manifest, iconos e instalación PWA y comprobar Chrome para Android y Safari en iPhone. La sincronización sin conexión se diseña si las pruebas muestran que el taller la necesita. [Despliegue de React](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/) · [Instalación de una PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
4. Añadir el canal de recordatorios elegido con usuarios después de comprobar los avisos dentro de la app. Opciones iniciales: correo o Web Push programado desde el servidor. Cada aviso se identifica por usuario, cuota, fecha y canal para evitar duplicados. En iOS, probar Web Push desde la app añadida a la pantalla de inicio y tras la solicitud de permiso desde un control visible. [Web Push en WebKit](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)

## Navegación y componentes

- **Móvil.** Barra inferior con Inicio, Cotizaciones, Movimientos y Más, que abre Productos, Pedidos, Análisis, Cuentas, Pagos y Ajustes según las funciones disponibles. La primera versión de Make muestra las vistas que ya funcionan. El editor usa una acción fija abajo con espacio para el teclado y para la última fila. Objetivo de altura táctil de 48 px. Revisar anchos de 360 y 390 px.
- **Escritorio.** Navegación lateral, selector de espacio y título en la parte superior. En el editor, formulario a la izquierda y resumen a la derecha cuando quepan ambos. Reutilizar buscador, filas de materiales, campos monetarios, etiquetas de estado, confirmaciones y formularios. Revisar 768 y 1440 px.
- **Estados.** Diseñar una lista vacía inicial con una acción útil, una búsqueda sin coincidencias, campos inválidos con mensaje cerca del campo, error de guardado con reintento, confirmación visible y borrado con aviso. El error de guardado conserva el borrador. Incluir carga y desconexión al incorporar Supabase. Acompañar los colores de estado con texto o icono, usar foco visible y mantener el orden de teclado.

## Escenarios para comprobar las cifras

- **Cotización.** Materiales $92,70, mano de obra $42,00, otros $8,00. Costo $142,70. A 30 %, precio $185,51 y ganancia estimada $42,81. A 40 %, precio $199,78. Convertir y redondear cada importe en centavos. Al modificar el catálogo, abrir una cotización anterior y comprobar que conserva los importes originales.
- **Cobro y resultado.** Pedido pactado en $185,51. Cobrar $80,00 deja $105,51 pendientes. Si el costo real completo es $150,00, la ganancia del pedido cerrado es $35,51. Si el costo supera el precio, mostrar la pérdida con su importe. El cobro, las salidas y el saldo de caja se calculan por movimiento y fecha, con una vista por período.
- **Tarjeta y cuota.** Cupo de $500,00 y deuda de $120,00 dejan $380,00 de cupo disponible. Pagar una compra de tarjeta desde el banco evita duplicar el gasto que ya registró la compra. Máquina de $1.200,00 en 12 cuotas de $100,00. Tras el primer pago el registro muestra 1 de 12 cuotas y $1.100,00 pendientes. En el producto real, separar capital, intereses e inversión cuando corresponda.

La [guía de Figma Make](figma-make.md) contiene el prompt inicial y los encargos de continuación. La validación con talleres determina qué mejoras se incorporan primero después del prototipo.
