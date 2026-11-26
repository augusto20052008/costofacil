# Prompts para CostoFácil en Figma Make

Usar el [diseño existente](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL) como referencia. En Make, adjuntar el frame «Mis productos» desde **+ → Add context** o copiarlo al chat. Si una pantalla nueva se aparta del diseño, adjuntar solo el frame correspondiente y pedir que se ajuste esa vista. Los pasos siguientes se envían después de comprobar el anterior. [Documentación de Figma Make](https://help.figma.com/hc/en-us/articles/31304412302231-Explore-Figma-Make)

- `3:20` · Mis productos. Buscador, tarjetas de productos y botón de alta.
- `4:99` · Producto. Materiales, mano de obra, otros gastos y costo al pie.
- `4:175` · Cuánto cobrar. Precio grande, porcentaje editable y desglose.
- `5:160` · Confirmación. Mantener el diálogo y actualizar el texto según la acción.
- `5:185` · Identidad. Plus Jakarta Sans, teja `#C2410C`, naranja `#F76707`, crema `#FFEEDF`, tinta `#1F2937` y verde `#2B8A3E`.

## 1. Pegar este prompt con el frame de referencia

```text
Diseña y construye en Figma Make un prototipo web adaptable de CostoFácil para pequeños talleres de carpintería de Loja, Ecuador. La tarea es abrir un producto guardado, revisar lo que cuesta fabricarlo, fijar el precio y preparar una cotización para WhatsApp. Haz que esa tarea funcione completa. Usa español de Ecuador, USD y datos ficticios. Conserva la identidad del frame adjunto: Plus Jakarta Sans, fondo cálido, tarjetas claras, acción principal en teja #C2410C, acento naranja #F76707, crema #FFEEDF, texto #1F2937 y verde #2B8A3E para la ganancia. Usa «Te cuesta», «Cobra» y «Ganancia estimada». Evita banners, ilustraciones de relleno y métricas decorativas.

Vistas funcionales:
1. Mis productos. Pantalla inicial en Negocio. Buscador, tarjeta «Mesa de comedor» con la descripción «6 puestos · madera de laurel», acción «Nueva cotización» y opción para crear o duplicar un producto. Permite abrir la mesa en un toque.
2. Producto y costos. Permite agregar o quitar materiales, indicar nombre, unidad, cantidad decimal y precio unitario, editar horas y costo por hora, y añadir otros gastos con descripción. Muestra los subtotales y el costo completo junto a «Calcular precio». Mantén lo editado si se vuelve desde la siguiente vista. Marca campos inválidos con una indicación junto al campo.
3. Precio sugerido. Destaca el precio con el costo y la ganancia estimada visibles. Permite elegir 20 %, 30 %, 40 % u Otro. Etiqueta el porcentaje «sobre el costo». Recalcula al cambiar un valor. «Guardar cotización» registra una sola cotización con los importes de ese momento y muestra «Cotización guardada». «Preparar para WhatsApp» abre una vista previa con el producto, su descripción y el precio. Ofrece copiar el texto o abrir el mensaje prellenado en WhatsApp. Confirma «Mensaje listo para WhatsApp» al prepararlo. Mantén los costos internos fuera del texto al cliente.
4. Cotizaciones. Muestra la lista guardada con nombre del producto, fecha, precio y estado, y permite abrir el detalle y volver a preparar el mensaje. El detalle conserva las cifras aunque luego cambie el producto original. Usa búsqueda, estados vacíos y una acción para volver al catálogo. Incluye «Restablecer datos de ejemplo» con confirmación en un menú secundario.

Carga esta mesa: 6 tablones a $9,50; 1 caja de tornillos a $4,50; 1 litro de cola a $6,00; 4 lijas a $0,80; 1 galón de sellador y laca a $22,00; 12 horas a $3,50; otros gastos $8,00. Convierte los importes a centavos y redondea cada línea. Materiales $92,70, mano de obra $42,00 y otros $8,00 dan $142,70. Con 30 % sobre el costo muestra precio $185,51 y ganancia estimada $42,81. Con 40 % muestra precio $199,78. Guarda productos, borradores y cotizaciones de ejemplo en este navegador. Mantén el borrador si el guardado falla y presenta la acción de reintentar.

En móvil, usa una columna a 360 y 390 px, controles táctiles de al menos 48 px y espacio debajo de acciones fijas. En escritorio, usa un ancho amplio a 1440 px con navegación lateral y el resumen al lado del formulario. En ambos tamaños, muestra etiquetas, foco visible por teclado y estados con texto. Construye la navegación de las vistas anteriores y componentes que puedan reutilizarse al incorporar Pedidos, Movimientos y Pagos. Deja esas funciones para los encargos siguientes. Entrega el recorrido interactivo con el ejemplo cargado y revisa las cifras y el guardado al recargar.
```

**Verificar antes de continuar.** Completar el flujo a 360, 390, 768 y 1440 px. Probar otro porcentaje, cantidad decimal, campo inválido, doble clic en Guardar, regreso al editor, persistencia y reapertura del detalle. Cambiar el precio en el catálogo y volver a una cotización guardada. Comprobar el texto prellenado sin enviar un mensaje real.

## 2. Aceptación de cotización, pedido y cobros

```text
Extiende el prototipo de CostoFácil conservando el flujo actual y su sistema visual. En Cotizaciones habilita los estados Borrador, Lista, Aceptada y Cancelada. Aceptar una cotización crea un solo pedido con su precio guardado. Agrega lista de Pedidos y su detalle con estado de fabricación, precio acordado, monto cobrado, saldo por cobrar, gastos reales y ganancia o pérdida cuando se cierre con costos completos. Añade «Registrar cobro» y «Vincular gasto» con cuenta, fecha y monto. Cada operación alimenta los movimientos una sola vez. El ejemplo acepta la mesa de $185,51 y cobra $80,00 en Caja del taller, lo que deja $105,51 por cobrar. Al cerrar con $150,00 de costos reales muestra una ganancia de $35,51. Mantén separados estado del pedido, estado de cobro y resultado económico. Conserva los datos de ejemplo al recargar.
```

**Verificar antes de continuar.** Abrir la cotización aceptada y volver al mismo pedido. Registrar y corregir un cobro. Comprobar el saldo pendiente, el único movimiento asociado y un caso de pérdida.

## 3. Inicio, movimientos, análisis, tarjetas y cuotas

Construir primero el apartado de **Inicio y Movimientos**. Una vez que los saldos cuadren, añadir **Cuentas y Pagos** en otro encargo. Si Make pierde el contexto, adjuntar la pantalla que se va a modificar.

```text
Agrega Inicio, Movimientos y Análisis a CostoFácil usando los cobros y gastos del prototipo como origen. Inicio muestra saldo en cuentas, entradas y salidas del mes, por cobrar, próximo compromiso y acceso a Nueva cotización. Movimientos registra ingresos, gastos y transferencias con fecha, cuenta, categoría y pedido opcional. Filtra por período y tipo. Análisis muestra montos por categoría con una gráfica etiquetada y una lista con los valores. La navegación móvil usa Inicio, Cotizaciones, Movimientos y Más. Mantén accesibles las funciones ya comprobadas y actualiza los totales cuando se registra o corrige un movimiento.
```

```text
Agrega Cuentas y Pagos a CostoFácil. En Cuentas muestra Caja, Banco y Tarjeta. La tarjeta de ejemplo tiene $500,00 de cupo, $120,00 de deuda y $380,00 de cupo disponible. Muestra el cupo aparte del dinero en caja. En Pagos muestra la Máquina del taller, con 12 cuotas de $100,00, próxima fecha, progreso y saldo. «Registrar pago» confirma fecha y cuenta, añade un solo movimiento y deja 1 de 12 cuotas pagadas y $1.100,00 pendientes. En Inicio muestra una alerta de vencimiento que abre el detalle correcto. Agrega el selector Negocio / Personal. Al cambiar, filtra cuentas, estadísticas, movimientos y avisos, con los productos, cotizaciones y pedidos dentro de Negocio. Usa fechas coherentes con el día de prueba y avisos dentro de la app. Las notificaciones del dispositivo pertenecen a la implementación posterior.
```

**Verificar al cerrar.** Confirmar que Personal y Negocio conservan sus propios datos. Pagar la cuota y comprobar el movimiento, el único cargo en cuenta y la actualización de la alerta. Revisar los estados vacío, vencido, pagado y error recuperable. Comparar de nuevo el editor de cotizaciones con los frames originales antes de exportar la referencia de código.
