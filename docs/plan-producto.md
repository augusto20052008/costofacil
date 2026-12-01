# CostoFácil · Plan de producto e implementación

Plan de trabajo · 26 de noviembre de 2026

[Primer encargo y secuencia de Figma Make](figma-make.md) · [Guion de la demo y entregas UTPL](../README.md) · [Repositorio del producto](https://github.com/augusto20052008/costofacil)

## 1. Producto y alcance

CostoFácil ayuda a un taller de carpintería de Loja a **cotizar un trabajo, cobrarlo y saber cuánto dejó**. La cotización aporta los costos previstos. El pedido conserva el acuerdo con el cliente y reúne los cobros y costos reales. Esos registros se reflejan en las cuentas y en los análisis del taller. El espacio **Personal** usa el mismo control financiero con cuentas, pagos y estadísticas propios.

**La tarea inicial** empieza cuando un cliente pide precio por WhatsApp. El dueño del taller puede reutilizar un mueble, corregir materiales y mano de obra, fijar el precio y tener una cotización lista para compartir. En el mostrador usa el celular. En escritorio revisa listas, corrige costos y compara períodos. El diseño y las reglas son comunes a ambos.

- **Demo y primera validación.** Catálogo, editor de costos, precio, cotización guardada y WhatsApp. Datos de ejemplo. Temas claro y oscuro. Se añaden en ese orden, vista por vista.
- **Piloto de negocio.** Pedidos, anticipos, cobros, gastos, movimientos, cuentas, resultados y reportes básicos. Inicio operativo cuando haya cifras reales que mostrar.
- **Control financiero ampliado.** Tarjetas, cuotas, avisos y Personal. Luego, según el uso observado, precios de insumos, proveedores, gastos por actividad o lugar, metas, exportaciones y migración.
- **Exploración posterior.** Inventario, compras y existencias, activos y depreciación, colaboración, instalación en tiendas, sincronización sin conexión, suscripciones e IA. Se priorizan con evidencia de uso y reglas propias. Para facturación electrónica, impuestos o contabilidad formal se delimitará un alcance específico.

La hipótesis de segmento sigue siendo el taller de muebles a pedido. Un negocio diferente podrá aprovechar Movimientos y Pagos cuando los espacios sean configurables. Para el piloto se propone una cuenta propietaria por taller. USD y español de Ecuador como base, con fechas operativas en `America/Guayaquil`.

## 2. Qué tenemos y qué hay que adaptar

- **Diseño original de CostoFácil.** Revisados en Figma los frames «Tus productos», «Mesa de comedor» y «Precio sugerido». Se aprovechan el buscador, las filas de costos con subtotal, la acción fija inferior y la jerarquía del precio. Se reubica el resumen semanal del catálogo en Inicio cuando sus cifras sean trazables. En el resultado se muestran costo, precio y **ganancia estimada**. Preparar el mensaje y guardar la cotización son acciones independientes. [Diseño original](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL)
- **MVP HTML.** Ya permite editar y guardar productos, calcular precios y abrir WhatsApp. Registra automáticamente una cotización al copiar o abrir el mensaje y guarda un registro resumido. El nuevo flujo guarda una versión completa explícitamente y permite volver a compartir la misma cotización. La entrada al proveedor de mensajería solo acredita que se preparó el mensaje.
- **Control Financiero.** Se revisaron el manual, el código de dinero y cuotas y el inventario de pantallas. Sus 84 pruebas existentes pasaron el 26 de noviembre de 2026. Reutilizar, después de adaptar y probar, los formatos y parseo de dinero de `src/core/money.ts`, las fechas y cuotas de `src/core/schedule.ts` y sus casos de prueba. La captura rápida, el selector de espacios, los filtros, el desglose de gastos y la lista de vencimientos aportan patrones de interacción. También existen catálogos, presupuestos, metas, patrimonio, sugerencias por reglas, exportación y respaldo local.
- **Plataforma.** CostoFácil aún tiene documentación en GitHub y un MVP HTML suelto. La app web necesita una capa de datos, sesiones, control de acceso y operaciones transaccionales propias. El archivo SQLite, el PIN de escritorio, los respaldos locales y el notificador de Windows requieren flujos de migración o equivalentes web. La demo y las pruebas de navegador usan datos ficticios.

## 3. Navegación y presentación

### Escritorio y móvil

- **Escritorio.** Menú lateral con Inicio, Cotizaciones, Productos y Pedidos en el bloque de negocio. Movimientos, Cuentas, Pagos y Análisis en el bloque financiero. Ajustes al pie. El selector Negocio / Personal aparece arriba y el título de la vista conserva ese contexto. En el editor, campos a la izquierda y panel de resumen a la derecha. En listas, columnas ordenables cuando aporten al trabajo y filtros con un botón para limpiar.
- **Móvil.** Barra inferior de piloto con Inicio, Cotizaciones, Movimientos y Más. Más agrupa Productos, Pedidos, Cuentas, Pagos, Análisis y Ajustes. En Personal, Cuentas ocupa el acceso que usa Cotizaciones en Negocio. La primera entrega en Make muestra Productos, Cotizaciones y los controles de apariencia. Las listas pasan a filas apiladas con nombre, estado y monto visibles. En el editor, una columna y una acción fija que respeta teclado, áreas seguras y último campo.
- **Entrada y prioridades.** La demo abre en Productos con «Nueva cotización» como acción principal. Más adelante, Inicio de Negocio destaca «Nueva cotización» y las acciones pendientes. Inicio de Personal destaca «Registrar movimiento». El cambio de espacio debe conservar filtros por separado y, si hay un borrador en curso, guardarlo o dar la opción de seguir editando antes de salir.
- **Criterio común.** Español de Ecuador, importes en USD con centavos, fechas inequívocas y nombres cotidianos. Conservar búsquedas y filtros al regresar de un detalle. Probar móvil a 360 y 390 px, ancho intermedio a 768 px y escritorio a 1440 px, con texto ampliado al 200 %. Usar controles táctiles de 48 px como objetivo, etiquetas visibles, orden de tabulación, foco claro y mensajes de error vinculados a los campos.

### Tema claro, oscuro y sistema

Propuesta inicial. Conservar Plus Jakarta Sans, formas simples y la identidad cálida. Usar cifras tabulares para alinear dinero. Espaciados de 4, 8, 12, 16, 24 y 32 px. Precio como cifra principal, subtotales como apoyo y una acción principal visible por paso. El resumen de costos permanece a la vista mientras se edita si el tamaño de pantalla lo permite.

- **Claro.** Fondo `#FFF8F1`, superficie `#FFFFFF`, texto `#1F2937`, secundario `#596273`, botón `#C2410C` con texto blanco, borde de campo `#8D8076` y acento de marca `#F76707`. Ese naranja brillante se reserva para detalles sin texto blanco pequeño.
- **Oscuro.** Fondo `#1C1917`, superficie `#27221E`, texto `#F5EDE7`, secundario `#C2B7AF`, botón `#FF9B65` con texto `#1C130E` y borde de campo `#897A70`.
- **Estados.** Positivo claro `#176537` sobre `#E3F4E8` y oscuro `#9DEAB2` sobre `#203529`. Error claro `#9B271C` sobre `#FCE8E4` y oscuro `#FFB4A9` sobre `#422522`. Advertencia clara `#825100` sobre `#FFF0CF` y oscura `#FFD588` sobre `#3E2D19`. Mostrar un texto como «Vencido», «Cobrado» o «Pérdida» junto con el color.
- **Preferencia y revisión.** Selector Sistema / Claro / Oscuro en la demo, persistido en el navegador. Más adelante, en Ajustes. Definir tokens por función para fondo, superficie, texto, borde, foco, acción y estados. Las parejas de texto y botón propuestas dan 5,18:1 en claro y 8,82:1 en oscuro. Revisar también foco, gráficos, contraste de inputs y ambos temas en las pantallas terminadas. [Contraste WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## 4. Vistas y tareas en orden de construcción

Los identificadores sirven para vincular cada trabajo con su vista, sus pruebas y, después, un issue de GitHub. Cada bloque depende de que funcione el recorrido anterior.

### Bloque 1 · Cotización funcional en Figma Make

1. **CF-01 · Base visual y Mis productos.** Revisar frames originales y crear tokens, botones, campos, filas y barras adaptables. Crear buscador, cuatro fichas de ejemplo y acciones «Nueva cotización», «Nuevo producto» y «Duplicar». En el alta, elegir producto existente o empezar desde cero. La tarjeta muestra nombre, descripción y precio sugerido si se puede calcular. Diseñar lista vacía y búsqueda sin resultados.
2. **CF-02 · Editor de costos.** Nombre y descripción del trabajo. Materiales con nombre, unidad, cantidad decimal y precio unitario. Mano de obra con horas y valor por hora. Otros gastos como filas con concepto e importe. Agregar, editar y quitar partidas. Mostrar subtotales y total mientras se escribe. Dar foco a la fila nueva, validar entradas y conservar el borrador al volver desde el precio. Cotizar desde una ficha copia sus partidas al borrador. «Editar producto» guarda los cambios en la plantilla.
3. **CF-03 · Precio sugerido.** Mostrar «Cobra», «Te cuesta» y «Ganancia estimada». 20 %, 30 %, 40 % u otro porcentaje **sobre el costo**. Incluir desglose de costos. El botón «Guardar cotización» confirma el guardado y abre su detalle. El porcentaje se edita sin perder el foco del campo. Probar 0 % y un porcentaje personalizado decimal.
4. **CF-04 · Cotizaciones y mensaje.** Lista con búsqueda, fecha, monto y estado. Detalle con los importes guardados y la acción «Preparar para WhatsApp». Vista previa con nombre del trabajo, descripción para el cliente y precio, más acciones «Copiar texto» y «Abrir WhatsApp». Cliente y teléfono opcionales. Capturar error de almacenamiento con reintento, impedir duplicados y mantener guardado al recargar.

**Cierre del bloque.** Abrir la mesa, modificar un costo y deshacer la edición, aplicar 30 %, guardar, recargar, reabrir y copiar o preparar el mensaje. Validar a 360, 390, 768 y 1440 px en los dos temas. Confirmación de cifras con el caso de prueba al final de este documento.

### Bloque 2 · De la cotización al pedido

5. **CF-05 · Estados y aceptación.** Cotización en Borrador, Lista, Aceptada o Cancelada. El borrador es editable. Una cotización lista conserva su versión de costos. Para cambiar el acuerdo, duplicar a un borrador y conservar la anterior identificada. Guardar la aceptación manual y crear exactamente un pedido, incluso ante dos clics o un reintento. Agregar cliente, contacto, fecha de entrega y notas internas.
6. **CF-06 · Pedidos.** Lista por estado y fecha de entrega. Detalle con precio pactado, cobrado, por cobrar, costos previstos y costos reales. Estado de fabricación Pendiente / En fabricación / Entregado / Cancelado. El estado de cobro se deriva de los registros. Registrar la finalización de costos por separado de entregar y cobrar.
7. **CF-07 · Cobros y gastos reales.** Registrar anticipo o abono con fecha, cuenta y método opcional. Registrar o vincular un gasto existente con categoría, pedido y nota. Usar Caja y Banco de ejemplo hasta diseñar las pantallas de Cuentas. Mostrar ambos en la actividad del pedido y, al incorporar Movimientos, hacer que esa vista consulte los mismos registros. Permitir correcciones con historial. Si hay cobros y se cancela un pedido, mostrar el saldo recibido y resolver devoluciones o ajustes explícitamente antes del cierre.
8. **CF-08 · Resultado del pedido.** Mostrar avance de costos y «Resultado provisional» mientras falten gastos. Al confirmar los costos, mostrar ganancia o pérdida del pedido y diferencia frente a lo estimado. Poder abrir el movimiento fuente. Alertar sobre abonos superiores al monto pendiente y pedir corrección o gestionar el excedente en un flujo posterior.

**Cierre del bloque.** La mesa aceptada genera un solo pedido. Cobrar $80,00 reduce el saldo por cobrar a $105,51 y agrega un solo movimiento. Completar $150,00 en costos deja $35,51 de ganancia en el pedido. Cobrar y cerrar costos son acciones independientes.

### Bloque 3 · Control diario y análisis

9. **CF-09 · Movimientos y categorías.** Lista por fecha y tipo, búsqueda por descripción, filtros por cuenta, categoría y pedido. Captura rápida con importe, fecha, cuenta y categoría. Agregar nota, lugar, proveedor o artículo si hace falta en un segundo paso. Ingresos, gastos y transferencias con origen y destino. Una corrección recalcula los saldos y afecta el pedido vinculado si corresponde.
10. **CF-10 · Cuentas e Inicio.** Alta y detalle de Caja y Banco con saldo inicial y fecha de apertura. Inicio muestra «Disponible en caja y bancos», «Entradas del mes», «Salidas del mes», «Por cobrar» y una lista de pendientes. Cada cifra abre su lista con el filtro aplicado. Separar el cambio de período de las métricas al día como disponible y saldo por cobrar.
11. **CF-11 · Análisis.** Seleccionar período y comparar con el anterior. Ver flujo de caja y gastos por categoría, con monto y cantidad de movimientos. En Negocio, pedidos cerrados con su resultado y costos principales. La gráfica tiene unidades, etiquetas y el mismo dato como lista. Las cifras permiten llegar a los movimientos o pedidos que las explican.
12. **CF-12 · Clientes y proveedores.** Completar directorio mínimo con historial de cotizaciones, pedidos o compras. Añadir contacto y datos opcionales sin obligar al usuario a completar toda la ficha. Categorías y contactos usados se archivan para conservar referencias históricas.

**Cierre del bloque.** Un cobro, un gasto y una transferencia cuadran entre detalle, lista y resumen. Al filtrar una categoría, el subtotal coincide con los registros. Una transferencia interna conserva el total de las dos cuentas.

### Bloque 4 · Tarjetas, cuotas, recordatorios y Personal

13. **CF-13 · Tarjetas.** Alta manual con alias, cupo, deuda al comenzar, día de corte y día de pago. Detalle con deuda, cupo disponible y compras. Una compra se clasifica cuando ocurre. Pagar la tarjeta desde el banco reduce el dinero disponible y la deuda, y se puede ver en ambas cuentas. Mantener el crédito disponible separado del dinero en caja.
14. **CF-14 · Compromisos y cuotas.** Crear una deuda finita o un pago recurrente. Indicar total, entrada si aplica, frecuencia, primer vencimiento, monto y cantidad de cuotas, o calcular cantidad y última cuota. Mostrar avance, pagadas, próximas y vencidas. Registrar una cuota con fecha y cuenta, con soporte para cuotas ya pagadas antes del alta. Probar fin de mes, última cuota distinta y pago fuera de fecha. En el piloto se paga la cuota completa. El pago parcial de una cuota necesita su propio diseño.
15. **CF-15 · Avisos.** Centro de avisos para cuotas próximas y vencidas, con enlace al compromiso y texto «Vence hoy» o «Vencido». Probar un umbral inicial de tres días con el taller. Después evaluar correo o notificación web. Programar en servidor, deduplicar por cuota/fecha/canal, suspender al pagar y respetar preferencias. En iPhone, probar Web Push con la app añadida a Inicio y el permiso solicitado por una acción visible. [Web Push en iOS y iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)
16. **CF-16 · Personal y ajustes.** Alta de espacios, selector, apariencia y configuración básica. En Personal, Inicio, Movimientos, Cuentas, Pagos y Análisis usan sus propios registros. En Negocio se habilitan cotizaciones y pedidos. Un cambio de espacio actualiza contenido, filtros y formularios. Probar acceso por URL, buscador y creación rápida con el contexto correcto.

**Cierre del bloque.** Una compra con tarjeta y su pago dejan una sola imputación de gasto. Una cuota pagada actualiza cuenta, deuda y aviso. Negocio y Personal muestran importes independientes y el servidor aplica el mismo aislamiento.

### Bloque 5 · Ampliaciones a validar

17. **CF-17 · Materiales, proveedores y costos.** Catálogo común de insumos y unidades, proveedor e historial de precios. Sugerir precio reciente y mostrar variaciones cuando exista historial suficiente. Aplicar cambios al presupuesto en curso con confirmación y conservar las cotizaciones guardadas. Analizar por material, proveedor, lugar o actividad cuando el usuario registra esas dimensiones.
18. **CF-18 · Presupuestos, metas y patrimonio.** Presupuesto por categoría, alertas por desviación, metas con aportes y fecha, activos e inversiones. Ejemplos de uso: compra de una camioneta y compra de una máquina. Validar cómo se registran adquisición, capital e intereses antes de sumar resultados patrimoniales.
19. **CF-19 · Exportación y migración.** Exportación CSV por espacio y período. Si hace falta importar Control Financiero, diseñar primero una vista previa con mapeo de cuentas y categorías, detección de duplicados y conciliación de saldos antes de grabar. Probar con un archivo de ejemplo y revisar permisos en todo el flujo.
20. **CF-20 · Automatización e IA.** Empezar por reglas que sugieran categoría, alertas por subidas de precios y resúmenes con enlaces a registros. Evaluar IA cuando haya datos consistentes y se puedan revisar las sugerencias. Cualquier recomendación o cambio de clasificación queda sujeto a confirmación.

### Tamaño y dependencias

La demo requiere cuatro entregas pequeñas de diseño funcional y una revisión del recorrido completo. El piloto añade ocho entregas de negocio y control diario. El bloque de finanzas ampliadas añade cuatro. Las cuatro ampliaciones se mantienen en el backlog de validación. Las operaciones que afectan el dinero de varias formas, como cobros, transferencias y cuotas, requieren probar el cálculo, la persistencia y las correcciones antes de darlas por terminadas.

El orden de implementación sale de las dependencias. El catálogo alimenta el editor, el editor alimenta el precio, la versión guardada alimenta el pedido y sus cobros alimentan los informes. En la base de datos, los espacios y permisos existen desde la primera migración aunque el selector de Personal llegue después. Cada tarea queda lista cuando la vista responde, sus cifras cuadran y se puede repetir la prueba de aceptación.

## 5. Reglas compartidas y casos de prueba

- **Dinero.** Guardar montos en centavos enteros. Validar cantidades y porcentajes decimales con conversión exacta a escala fija. Redondear cada partida a centavos y aplicar un solo redondeo al precio final. Usar el mismo contrato en UI, dominio y base de datos. La partida incompleta tiene validación visible. La cotización lista exige un nombre y un costo positivo para el primer piloto.
- **Ganancia estimada.** Con un costo de $142,70 y un recargo de 30 % sobre el costo, el precio es $185,51. La ganancia estimada es $42,81, equivalente a aproximadamente 23,08 % del precio de venta. Etiquetar la base de cada porcentaje y evitar el valor de margen sobre venta en la primera vista para simplificar.
- **Ingresos, caja y resultado.** «Precio acordado» es el valor del pedido. «Cobrado» suma abonos vigentes menos devoluciones. «Por cobrar» es lo pactado menos lo cobrado. «Ganancia del pedido» es precio pactado menos costos directos reales y queda provisional hasta confirmar los costos. El dinero disponible y el flujo mensual se calculan desde los movimientos de cuentas líquidas. La ganancia del pedido es operativa y se presenta con su alcance.
- **Saldos e inversión.** Saldo inicial y transferencias internas quedan fuera de entradas y salidas operativas. La compra con tarjeta se imputa al gasto al comprar. El pago posterior se refleja como salida de banco y reducción de deuda. El flujo de caja puede mostrar esa salida con etiqueta «Pago de tarjeta». Cuando se clasifique una cuota de equipo, separar lo que corresponde a capital e intereses y mostrar su efecto en caja.
- **Un movimiento con varios destinos.** Un cobro o pago tiene una referencia única al pedido/cuota y a sus cuentas. Si un gasto debe distribuirse entre pedidos, incorporar partidas de asignación cuya suma nunca supere el gasto. En el piloto, un gasto directo se vincula a un pedido. Las correcciones guardan la fecha, el usuario y la referencia del registro original.
- **Fechas.** Usar fecha civil para cuotas, cobros y períodos de negocio. Guardar marcas de auditoría como instantes. Fijar el calendario local de Ecuador y probar el cambio de mes. Las cuotas vencen, por ejemplo, el 31 de enero, el último día de febrero y el 31 de marzo cuando el vencimiento original se ancla al día 31.

### Escenarios de aceptación

- **Mesa de comedor.** Materiales $92,70 + mano de obra $42,00 + otros $8,00 = $142,70. Precio al 30 % de $185,51, ganancia estimada $42,81. Al 40 %, precio $199,78. Modificar un costo en la ficha y comprobar que la cotización guardada conserva su valor.
- **Pedido.** $185,51 acordados, $80,00 cobrados, $105,51 pendientes. $150,00 en costos completos deja $35,51 de ganancia. Con $200,00 de costos, mostrar pérdida de $14,49.
- **Tarjeta y equipo.** Cupo de $500,00 y deuda de $120,00 dejan $380,00 de crédito disponible. Máquina de $1.200,00 en 12 cuotas de $100,00. Tras pagar la primera, queda una cuota pagada y $1.100,00 pendientes. Repetir la petición de guardado y comprobar que los saldos cambian una vez.
- **Estados transversales.** Primer uso, lista sin coincidencias, guardando, confirmación, monto inválido, error recuperable, recarga, dos pestañas, sesión expirada y desconexión. Conservar lo que pueda recuperarse. Confirmar acciones con efecto en dinero, devolver el foco al terminar un diálogo y probar lector de pantalla en los flujos principales.

## 6. De Make a una web instalada desde el navegador

1. **Prototipo.** Usar Figma Design como referencia visual y un Figma Make independiente para el recorrido funcional. Aplicar los encargos de la [guía de Make](figma-make.md) en orden. Datos ficticios en el navegador durante la demo. Revisar la vista previa en móvil y escritorio antes de ampliar el alcance. [Figma Make](https://help.figma.com/hc/en-us/articles/31304412302231-Explore-Figma-Make)
2. **Base del producto.** React + TypeScript + Vite + Tailwind en el repositorio existente. Separar funciones de dinero y fechas, interfaz y persistencia. Extraer de Make los componentes que pasen revisión. Usar Vitest para reglas y Playwright para flujos. GitHub guarda el historial de cambios y recibe cambios por ramas. Figma documenta el envío a un repositorio nuevo y un flujo para trabajar sobre un repositorio vinculado. La propuesta inicial es revisar localmente el código de Make antes de incorporarlo al repositorio del producto. [Enviar desde Make a GitHub](https://help.figma.com/hc/en-us/articles/35463818346647-Push-from-Figma-Make-to-GitHub) · [Make con un repositorio existente](https://help.figma.com/hc/en-us/articles/40775535020695-Make-in-your-local-codebase)
3. **Datos reales.** La primera migración crea perfiles/espacios, productos y partidas, cotizaciones y versiones. Las siguientes incorporan clientes, pedidos, cuentas, categorías, movimientos/asignaciones, compromisos, cuotas y avisos. Usar Supabase Auth y PostgreSQL, restricciones con `space_id`, privilegios por rol y políticas por fila. Validar espacio y propietario en el servidor. Para aceptar, cobrar, transferir y pagar, guardar los cambios relacionados en una transacción con protección contra reintentos. Probar con dos usuarios y ambos espacios. [Supabase Auth](https://supabase.com/docs/guides/auth) · [Políticas por fila](https://supabase.com/docs/guides/database/postgres/row-level-security)
4. **Publicación.** Conectar GitHub a Cloudflare Pages. Vista previa por rama y publicación de `main` con `dist`. Revisar instalación limpia, tipado, pruebas y compilación en CI. Probar rutas al recargar, acceso a enlaces compartidos, recuperación de sesión y variables de entorno. Mantener ambientes de prueba y producción separados. [React en Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/)
5. **Móvil.** Una PWA adaptable para Android, iPhone y escritorio. Definir manifest, iconos e instalación por navegador y probar en equipos reales. Si falla la conexión, mostrar estado de guardado y conservar el borrador recuperable. Diseñar edición sin red y resolución de conflictos si las pruebas de campo justifican ese alcance. [Instalación de PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

## 7. Cómo lo presentamos y validamos

- **Demo académica.** La tarea que se presenta en vivo es cotizar la mesa. Abrir «Mis productos», mostrar el costo, elegir el 30 %, guardar y preparar el mensaje. Presentar pedidos y finanzas como evolución prevista. Usar móvil para enseñar la tarea principal y mostrar brevemente escritorio o cambio de tema si el tiempo lo permite. El guion, los turnos y los requisitos de entrega están en el [README del proyecto](../README.md).
- **Validación.** Dar la misma consigna a cinco personas del segmento. Registrar versión, dispositivo, si completaron sin ayuda, tiempo, importe obtenido y punto donde se trabaron. Objetivo inicial propuesto: al menos cuatro completan sin ayuda y quienes llegan al mensaje conservan el importe correcto. Las pruebas reales y las citas con respaldo se reportan como evidencia. Las cifras de la mesa pertenecen al caso de demostración.
- **Validación financiera del piloto.** Pedir que registren anticipo, gasto y cuota y que expliquen con sus palabras qué pueden cobrar, cuánto hay en el banco y cuánto dejó el pedido. Usar esa explicación para decidir nombres de métricas, campos obligatorios y orden de las acciones.

**Primera sesión de Figma.** Empezar por «Mis productos» y la base de componentes. Revisar a 390 px y 1440 px, en claro y oscuro. Tras validar esa primera vista, seguir con el editor de costos. El bloque termina con la cotización guardada y lista para WhatsApp.
