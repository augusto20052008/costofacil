# CostoFácil · Guía para Figma Make

## Punto de partida

El archivo existente de Figma Design es la referencia del equipo. El destino del trabajo es un archivo independiente llamado **CostoFácil · Prototipo web y móvil** en Figma Make. Crear el archivo cuando se confirme el inicio. Guardar su enlace y comprobar que abre una vista previa interactiva. Empezar por el encargo 1 y revisar sus criterios antes de aplicar el siguiente. [Documentación de Figma Make](https://help.figma.com/hc/en-us/articles/31304412302231-Explore-Figma-Make)

- [Tus productos](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL?node-id=3-20) · Buscar y elegir una ficha.
- [Mesa de comedor](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL?node-id=4-99) · Materiales, mano de obra, otros y costo.
- [Precio sugerido](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL?node-id=4-175) · Precio destacado, porcentaje y desglose.
- [Confirmación](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL?node-id=5-160) · Referencia para el estado del diálogo.
- [Identidad visual](https://www.figma.com/design/A8g0fwkdfzJKwV8HWrQFtL?node-id=5-185) · Color y tipografía.

Adjuntar primero «Tus productos» al contexto de Make. En los encargos posteriores, adjuntar el frame que corresponda a esa vista. Si se importa un pequeño proyecto local a un Make vacío, revisar que el archivo abre y compila tras la importación. Una importación exitosa acredita la carga de archivos y la vista previa acredita que el prototipo ejecuta. [Uso y descarga de código de Make](https://help.figma.com/hc/en-us/articles/35710574222487-Beyond-the-basics-Using-Figma-Make)

## 1. Mis productos y base visual · CF-01

```text
Construye la primera vista interactiva de CostoFácil, web adaptable para pequeños talleres de carpintería de Loja. Usa el frame «Tus productos» como referencia para jerarquía, buscador y filas. El encabezado muestra «Mis productos» y el contexto «Negocio». Coloca «Nueva cotización» como acción principal, el buscador inmediatamente antes de la lista y «Nuevo producto» como acción secundaria. La lista muestra nombre, descripción breve y precio sugerido. Acciones de ficha: abrir y duplicar. Incluye estado sin resultados con la acción «Limpiar búsqueda».

Usa datos ficticios, USD en español de Ecuador y Plus Jakarta Sans. Carga «Mesa de comedor», «Silla de madera», «Repisa flotante» y «Puerta de cedro». La mesa dice «6 puestos · madera de laurel» y muestra $185,51. Los otros precios de ejemplo son $42,90, $28,60 y $262,08. Prepara una selección de ficha existente para la acción «Nueva cotización», con opción «Empezar desde cero». Si se elige, muestra el origen seleccionado. El editor completo llega en el siguiente encargo.

Crea tokens semánticos y componentes reutilizables para botón, campo, filas, encabezado y navegación. Claro: fondo #FFF8F1, superficie #FFFFFF, texto #1F2937, secundario #596273 y acción #C2410C con texto blanco. Oscuro: fondo #1C1917, superficie #27221E, texto #F5EDE7, secundario #C2B7AF y acción #FF9B65 con texto #1C130E. Agrega preferencia Sistema / Claro / Oscuro y consérvala al recargar. Usa foco visible, nombres accesibles y controles táctiles de 48 px. En 390 px usa una columna sin desplazamiento horizontal. En 1440 px muestra navegación lateral y un listado amplio con el contenido alineado. Presenta la estructura resuelta a 360 y 768 px. Mantén visible solo la navegación que tiene una función comprobable.
```

**Revisión.** Buscar «mesa», comprobar la lista vacía al buscar algo inexistente, abrir la ficha en el selector y comprobar tema, teclado y persistencia. Validar el orden de las acciones y la lectura de la lista en móvil y escritorio antes de diseñar costos.

## 2. Editor de costos · CF-02

```text
Añade el editor al abrir una ficha o al comenzar desde cero. Usa el frame «Mesa de comedor» como referencia. Incluye nombre, descripción, materiales con nombre/unidad/cantidad decimal/precio unitario, mano de obra en horas a una tarifa y otros gastos en filas con concepto e importe. Agrega y quita partidas, muestra desglose y total en vivo y conserva el borrador al volver al listado o al resultado. Cotizar desde una ficha copia sus partidas. «Editar producto» guarda cambios en la plantilla. Al agregar una fila, enfoca su primer campo. Muestra errores junto a los campos e impide continuar mientras haya entradas inválidas.

Carga 6 tablones a $9,50, 1 caja de tornillos a $4,50, 1 litro de cola a $6,00, 4 lijas a $0,80, 1 galón de sellador y laca a $22,00, 12 horas a $3,50 y $8,00 de otros gastos. Usa centavos enteros para importes, redondea cada partida y comprueba los subtotales $92,70, $42,00 y $8,00. El costo muestra $142,70. En móvil usa una columna con costo y «Calcular precio» al pie. Respeta el área segura y el teclado. En escritorio, ubica el resumen junto al formulario y conserva el mismo orden de lectura.
```

**Revisión.** Probar cantidad decimal, campo inválido, cambio de un precio y vuelta al valor original. Verificar que el teclado móvil permite editar la última fila y que el borrador conserva los valores.

## 3. Precio sugerido · CF-03

```text
Añade «Precio sugerido» con el producto, «Cobra», «Te cuesta» y «Ganancia estimada». Usa el frame de precio como referencia. El porcentaje se aplica sobre el costo. Ofrece 20 %, 30 %, 40 % y Otro. Mantén el foco mientras se edita el valor personalizado. Destaca el importe principal y presenta materiales, mano de obra, otros y ganancia con sus montos. El control «Volver a costos» recupera lo editado. «Guardar cotización» debe aparecer como la acción principal y usa el guardado del encargo siguiente.

Para la mesa, costo $142,70, precio al 30 % de $185,51 y ganancia estimada de $42,81. Al 40 %, precio $199,78. Prueba 0 % y un porcentaje decimal. El tema aplica al resumen, al selector y a los estados; el texto explica cada cifra sin depender del color.
```

**Revisión.** Calcular los casos, volver al editor y confirmar que el porcentaje y los cambios en el borrador se conservan. Validar el recorrido con teclado.

## 4. Guardar y preparar para WhatsApp · CF-04

```text
Haz que «Guardar cotización» congele los importes y abra el detalle de una sola cotización. Usa un identificador estable de borrador para que los reintentos no dupliquen el registro. Añade historial con nombre, fecha, precio, estado y búsqueda. Persiste productos, borradores y cotizaciones de ejemplo en este navegador. Conserva el borrador ante un error de guardado y muestra «Reintentar». Incluye restablecer ejemplos con confirmación.

En el detalle, «Preparar para WhatsApp» abre una vista previa del mensaje con producto, descripción pública y precio. Los costos y la ganancia quedan en la vista interna. El nombre y número del cliente son opcionales. Ofrece «Copiar texto» y «Abrir WhatsApp». Usa la confirmación «Mensaje listo para WhatsApp». Volver a copiar o abrir WhatsApp utiliza la misma cotización guardada. Incluye una alternativa de copia manual si el portapapeles falla.
```

**Revisión.** Ejecutar catálogo → editor → precio → guardar → recargar → reabrir → preparar WhatsApp. Hacer doble clic al guardar, cambiar el precio de una ficha y comprobar que la cotización anterior conserva sus cifras. Revisar ambos temas a 360, 390, 768 y 1440 px. Comprobar el texto con un destinatario ficticio y completar la demostración en la vista previa del mensaje.

## 5. Después de la primera demostración

Aplicar un encargo por recorrido. Usar sus tareas y criterios en el [plan de producto](plan-producto.md).

1. **CF-05 a CF-08 · Pedidos y cobros.** Guardar aceptación y crear un único pedido. Añadir lista y detalle. Registrar un anticipo de $80,00 para la mesa de $185,51, vincular gastos reales y cerrar costos para mostrar el resultado de $35,51 si suman $150,00. Verificar cada operación contra sus registros.
2. **CF-09 a CF-12 · Movimientos, cuentas e Inicio.** Crear el listado y la captura rápida. Después conectar saldos, filtros, análisis, clientes y proveedores. Probar que cada monto abre su lista y que los filtros cuadran con el total.
3. **CF-13 a CF-16 · Tarjetas, cuotas, avisos y Personal.** Añadir primero cuenta de crédito, después compromiso y cobro de una cuota, luego alertas y selector de espacio. Usar la máquina de 12 cuotas y el caso de tarjeta del plan. Revisar que los datos de Personal y Negocio sigan separados.
4. **CF-17 en adelante · Evolución.** Priorizar con pruebas del taller. Revisar si conviene diseñar en Make o integrar directamente en la app de GitHub.
