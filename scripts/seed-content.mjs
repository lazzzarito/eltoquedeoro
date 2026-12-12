// Contenido de demostración para el blog. Textos originales, sin plantillas
// repetidas: cada artículo tiene su propio enfoque y ejemplos.

import { photosForPost } from '../src/lib/blog-photos.mjs';

function post(slug, title, description, tags, imageNumbers, body, date) {
  return {
    slug,
    title,
    description,
    tags,
    images: photosForPost(tags, imageNumbers.length),
    body: body.trim(),
    date,
    lang: 'es',
  };
}

export const spanishPosts = [
  post(
    'como-leer-el-precio-del-oro-sin-equivocarte',
    'Cómo leer el precio del oro sin equivocarte',
    'El precio que ves en pantalla no siempre es el que te pagan. Estas son las diferencias que importan al momento de cerrar una operación.',
    ['precio', 'mercado'],
    [1],
    `
Cuando alguien pregunta cuánto vale su oro, la respuesta rápida suele ser un número por gramo. El problema es que ese número casi nunca es el precio final. En Cuba conviven varias referencias: el precio internacional, la tasa informal del dólar, el valor por quilate y lo que cada comprador está dispuesto a pagar en un momento concreto.

La primera distinción es entre el precio de referencia y el precio de compra. El primero sirve para orientarse; el segundo incluye el margen de quien compra, el costo de fundir o reparar y el riesgo de quedarse con la pieza. Por eso dos personas pueden mirar la misma tabla y ofrecerte cifras distintas sin que ninguna esté mintiendo.

## Lo que sí conviene comparar

- El precio por gramo del quilate real de tu pieza, no del quilate que crees tener.
- Si el peso incluye piedras, broches o partes que no son oro.
- La tasa del dólar que usa el comprador para convertir a CUP.
- Si el pago es inmediato o en cuotas.

Antes de aceptar, pide que te expliquen la cuenta en voz alta. Un comprador serio no tiene problema en hacerlo. Si la explicación cambia según la cara del cliente, es una señal para buscar otra opción.
`,
    '2026-12-04',
  ),
  post(
    'por-que-el-precio-cambia-varias-veces-al-dia',
    'Por qué el precio cambia varias veces al día',
    'El oro no amanece con el mismo valor que tiene a mediodía. Entender qué mueve esas variaciones te ayuda a elegir el momento de comprar o vender.',
    ['precio', 'contexto'],
    [2, 3],
    `
El precio del oro se mueve por dos fuerzas que a veces van en direcciones opuestas. Una es el mercado internacional, que reacciona a las tasas de interés, al dólar y a las noticias económicas. La otra es el mercado cubano, donde la escasez de efectivo, la demanda local y la tasa informal pesan tanto o más que cualquier informe externo.

Por eso puede ocurrir que el oro suba en el mundo y en Cuba se mantenga igual, o que baje allá y aquí nadie quiera vender más barato. No hay una regla fija. Lo que sí se repite es que los movimientos grandes suelen llegar primero a los compradores profesionales y después al resto.

## Una costumbre útil

Anota el precio durante varios días antes de vender. No para adivinar el futuro, sino para reconocer cuándo una oferta está fuera de rango. Si el promedio de la semana fue de cierta cifra y alguien te ofrece mucho menos, sabrás que el problema no es el mercado.

También desconfía de las prisas. Los precios cambian, pero rara vez desaparecen en una hora. Si te presionan para cerrar en el momento, probablemente están protegiendo su margen, no tu conveniencia.
`,
    '2026-12-01',
  ),
  post(
    '18k-vs-14k-cual-se-vende-mejor',
    '18K o 14K: cuál se vende mejor en Cuba',
    'No siempre el quilate más alto es el más conveniente. Depende de la pieza, del comprador y del uso que le vayas a dar.',
    ['quilates', 'compra'],
    [4],
    `
El oro de 18K tiene 75% de metal puro; el de 14K ronda el 58%. En teoría, el primero vale más por gramo y debería ser más fácil de vender. En la práctica, el mercado cubano tiene sus propias costumbres: muchas piezas tradicionales son de 14K porque resisten mejor el uso diario y se trabajan con más facilidad.

Si vas a vender, el comprador mirará el quilate real, el peso y el estado. Una cadena de 18K muy gastada puede valer menos que una de 14K bien conservada. Si vas a comprar para usar, el 14K suele ser más resistente a los golpes y requiere menos mantenimiento.

## Lo que conviene preguntar

- Si el quilate está marcado en la pieza y si esa marca es confiable.
- Si el precio cambia mucho entre 18K y 14K en ese negocio.
- Si la pieza tiene partes de otro metal o baño.

No elijas solo por el número. El quilate importa, pero el estado, el diseño y la demanda del momento también juegan. Una pieza que a ti te parece antigua puede ser justo lo que otra persona está buscando.
`,
    '2026-11-28',
  ),
  post(
    'que-hacer-con-oro-heredado',
    'Qué hacer con oro heredado que no vas a usar',
    'Guardar por cariño está bien. Guardar por culpa, no. Estas opciones te ayudan a decidir sin arrepentirte.',
    ['herencias', 'decisiones'],
    [5, 6],
    `
El oro heredado llega con historia y con peso emocional. Antes de venderlo, separa dos cosas: lo que vale por el metal y lo que vale por el recuerdo. Una sortija de la abuela puede tener un valor sentimental enorme y un valor de fundición pequeño. Ninguna de las dos cifras es la correcta por sí sola.

Si decides conservar algunas piezas, guárdalas limpias, separadas y con una nota que explique su origen. Si decides vender otras, hazlo con calma y compara al menos tres ofertas. No tienes que vender todo el mismo día ni en el mismo lugar.

## Un ejercicio sencillo

Haz tres montones: usar, guardar y vender. En el de usar pon lo que realmente te pones. En el de guardar, lo que tiene historia familiar. En el de vender, lo que no usas y no tiene un significado especial para nadie.

Después revisa el montón de vender una semana después. Si sigues de acuerdo, adelante. Si algo te da pena, vuelve a guardarlo. Vender oro no debería sentirse como una traición.
`,
    '2026-11-24',
  ),
  post(
    'como-detecta-una-pieza-banada',
    'Cómo detectar una pieza bañada sin dañarla',
    'El imán y el aspecto no bastan. Estas comprobaciones caseras te dan pistas antes de pagar por algo que no es oro macizo.',
    ['seguridad', 'compra'],
    [7],
    `
Una pieza bañada puede verse dorada, pesar parecido y hasta tener una marca. La diferencia está en una capa fina de oro sobre otro metal. Si la usas mucho, esa capa se desgasta y aparece el color de debajo. El problema es que al momento de comprar no siempre se nota.

Empieza por los sitios de roce: bordes, cierres, partes internas de un anillo. Ahí se ve primero el metal base. Mira también si hay zonas con color distinto o pequeñas burbujas. Una pieza maciza envejece de forma uniforme; una bañada suele delatarse en los puntos de contacto.

## Pruebas que no la dañan

- Pasa un imán potente: si se pega con fuerza, probablemente no es oro.
- Compara el peso con una pieza similar de oro conocido.
- Pide una prueba de ácido o de rayos X a un joyero de confianza.

Ninguna prueba casera es definitiva. El imán no detecta el latón ni el cobre, y una pieza bañada sobre plata puede no reaccionar. Si la operación es grande, paga una verificación profesional. Es más barato que descubrir el problema después.
`,
    '2026-11-20',
  ),
  post(
    'balanzas-que-si-sirven-para-pesar-oro',
    'Balanzas que sí sirven para pesar oro',
    'Una balanza de cocina no es suficiente. Te contamos qué precisión buscar y cómo comprobar que está midiendo bien.',
    ['peso', 'herramientas'],
    [8],
    `
El oro se paga por gramo, y un error de medio gramo puede cambiar bastante el total. Las balanzas de cocina suelen tener precisión de un gramo, a veces de cinco. Para joyería hace falta una balanza digital con resolución de 0.01 gramos, idealmente 0.001 si vas a operar con piezas pequeñas.

No basta con que la balanza sea cara. Hay que colocarla en una superficie firme, lejos de corrientes de aire y calibrarla antes de usar. Una balanza mal calibrada puede marcar siempre un poco más o un poco menos, y tú no lo notas hasta que comparas con otra.

## Cómo comprobar una balanza

- Pesa una moneda o un objeto cuyo peso conozcas.
- Repite la medición tres veces y mira si coincide.
- Prueba con una pesa de calibración si tienes acceso a una.

En una compra importante, pide que pesen la pieza delante de ti y en una balanza que puedas ver. Si el vendedor se niega o cambia de balanza a mitad de la operación, es motivo para detenerse. La transparencia en el peso es lo mínimo.
`,
    '2026-11-16',
  ),
  post(
    'vender-oro-en-la-habana-zonas-y-horarios',
    'Vender oro en La Habana: zonas y horarios',
    'Dónde suele haber más movimiento, a qué hora conviene ir y por qué no siempre la primera oferta es la mejor.',
    ['la-habana', 'vender'],
    [9, 10],
    `
La Habana concentra buena parte de las operaciones de oro del país, pero no todas las zonas se comportan igual. En municipios como Plaza, Centro Habana o Vedado hay más joyerías, talleres y compradores particulares. En zonas residenciales el movimiento es menor y las ofertas pueden variar más.

El horario importa. Por la mañana suele haber más disponibilidad de efectivo y menos prisa. Los viernes y sábados hay más gente buscando, lo que puede jugar a favor o en contra según lo que necesites. Si vas a comparar varias ofertas, reserva una mañana completa y no cierres la primera.

## Antes de salir

- Lleva la pieza limpia y, si tienes, la documentación.
- Anota el peso en una balanza confiable.
- Define un precio mínimo y no lo muevas por presión.
- Diles a personas de confianza dónde vas y a qué hora regresas.

No exhibas la pieza en la calle ni la muestres a desconocidos que se acerquen sin haber acordado una cita. El mercado informal tiene gente seria, pero también oportunistas. La prudencia no ofende a nadie.
`,
    '2026-11-12',
  ),
  post(
    'comprar-oro-sin-papeles-que-revisar',
    'Comprar oro sin papeles: qué revisar antes de pagar',
    'La falta de factura no significa que la pieza sea mala, pero sí exige más cuidado. Esta lista te ordena la revisión.',
    ['compra', 'seguridad'],
    [11],
    `
Comprar oro sin factura es común en Cuba. La pieza puede ser perfectamente legítima, pero al no haber documentación la responsabilidad de verificar recae en ti. Lo primero es confirmar que el vendedor tiene una historia coherente: de dónde salió, cuánto tiempo la tuvo, por qué la vende. No necesitas un interrogatorio, solo sentido común.

Después revisa la pieza con calma. Peso, quilate, marcas, estado de los cierres y presencia de piedras. Si el vendedor no permite que la revise un joyero, es una señal de alerta. También conviene dejar constancia por escrito de la operación, aunque sea un mensaje de WhatsApp con el acuerdo.

## Puntos clave

- Pesa en una balanza con precisión de 0.01 g.
- Verifica el quilate con un profesional si la suma lo justifica.
- Revisa que la pieza no esté reportada como robada, cuando sea posible.
- Paga en un lugar seguro y con testigos.

El precio bajo no compensa un problema legal. Si algo te parece demasiado bueno para ser verdad, probablemente lo sea. Es mejor perder una oportunidad que quedarte con una pieza que no puedes usar ni vender.
`,
    '2026-11-08',
  ),
  post(
    'el-error-de-pesar-con-el-broche',
    'El error de pesar con el broche puesto',
    'Broches, pasadores y partes de otro metal inflan el peso. Separarlos antes de pesar te puede ahorrar una discusión.',
    ['peso', 'consejos'],
    [12],
    `
En una cadena, el broche puede pesar más de lo que parece. En un arete, el pasador. En una pulsera, el cierre. Si pesas la pieza completa y pagas por todo como si fuera oro, estás pagando de más por metal que quizá no lo sea.

Lo correcto es separar lo que se pueda separar sin dañar la pieza. Si el broche es de oro, cuenta. Si es de otro metal, no. En piezas antiguas es común encontrar cierres sustituidos o remiendos. Un joyero puede decirte qué partes son originales y cuáles no.

## Cómo hacerlo bien

- Pesa la pieza completa primero, solo como referencia.
- Identifica broches, pasadores y añadidos.
- Pesa de nuevo sin esas partes si es posible.
- Pide que el precio se calcule sobre el peso de oro real.

No se trata de desconfiar por defecto, sino de acordar una base clara. Si el vendedor insiste en pesar todo junto y no explica por qué, pregunta. Una operación transparente se sostiene en detalles pequeños.
`,
    '2026-11-04',
  ),
  post(
    'piedras-y-esmalte-como-afectan-el-precio',
    'Piedras y esmalte: cómo afectan el precio del oro',
    'Una pieza con piedras no se paga solo por el oro. Hay que separar el valor del metal, el de las gemas y el de la mano de obra.',
    ['joyas', 'precio'],
    [1, 4],
    `
Cuando una joya lleva piedras, el precio deja de ser una simple multiplicación por gramo. El comprador puede pagar el oro, ignorar las piedras o valorarlas aparte si son de calidad. El esmalte, por su parte, suele restar valor de fundición porque hay que retirarlo antes de fundir.

Si las piedras son decorativas, lo más probable es que no sumen mucho. Si son diamantes, rubíes o esmeraldas, conviene una tasación independiente. No todas las piedras brillantes son valiosas, y una gema rota puede reducir el valor de la pieza.

## Qué preguntar

- ¿El precio incluye las piedras o solo el oro?
- ¿Se pueden retirar sin dañar la montura?
- ¿Hay certificado o tasación de las gemas?
- ¿El esmalte es original o un relleno posterior?

Si te interesa la pieza como joya y no como metal, el valor cambia por completo. Una sortija con una piedra bonita puede valer más para quien la usa que para quien la funde. Decide primero qué estás comprando: oro, diseño o ambas cosas.
`,
    '2026-10-31',
  ),
  post(
    'cadenas-rotas-reparar-o-vender',
    'Cadenas rotas: ¿reparar o vender?',
    'Una rotura no siempre condena la pieza. Compara el costo de reparación con lo que perderías al venderla como chatarra.',
    ['reparaciones', 'joyas'],
    [5],
    `
Una cadena rota puede tener arreglo por poco dinero o puede ser el final de su vida útil. Todo depende del tipo de rotura, del grosor y de si falta algún eslabón. Antes de venderla por peso, pide un presupuesto de reparación. A veces la diferencia es enorme.

Las roturas en el cierre son las más sencillas. Las roturas en el centro de la cadena requieren soldadura y pulido, y no siempre quedan invisibles. Si la pieza es fina y ya tiene varios remiendos, quizá no valga la pena.

## Cómo decidir

- Pide dos presupuestos distintos.
- Pregunta si la reparación afecta el peso o el quilate.
- Calcula el valor de la pieza reparada frente al valor como metal.
- Revisa si la cadena tiene valor sentimental.

Si la reparación cuesta más que la diferencia entre venderla rota y venderla arreglada, no hay negocio. Si la pieza es especial, el valor sentimental también cuenta. No todo se mide en gramos.
`,
    '2026-10-27',
  ),
  post(
    'que-significa-oro-de-ley',
    'Qué significa realmente "oro de ley"',
    'La expresión se usa mucho y se define poco. Te explicamos qué implica y por qué no basta para saber el quilate.',
    ['quilates', 'conceptos'],
    [6],
    `
"Oro de ley" es una forma coloquial de decir que una pieza tiene el contenido de oro que debería tener según su quilate. No es una marca oficial ni un certificado. Si alguien te dice que su oro es "de ley" sin más detalles, está diciendo poco.

En joyería, la ley se expresa en milésimas o en quilates. El oro de 18K tiene una ley de 750 milésimas; el de 14K, de 585. Una pieza puede ser de ley y estar desgastada, o tener una marca de ley que no coincide con el metal real. La única forma de saberlo es verificar.

## Cómo se comprueba

- Busca la marca en el interior de la pieza.
- Pide una prueba de ácido o de rayos X.
- Compara el peso y el color con una pieza similar conocida.

La palabra "ley" no sustituye una prueba. Si la operación es importante, verifica. Y si el vendedor se molesta por la pregunta, pregúntate por qué.
`,
    '2026-10-23',
  ),
  post(
    'diferencia-entre-quilate-y-kilate',
    'Quilate y kilate: no son lo mismo',
    'Una letra cambia el significado. El quilate mide pureza del oro; el kilate mide peso de piedras preciosas.',
    ['conceptos', 'quilates'],
    [7],
    `
En español se confunden mucho, y la confusión tiene consecuencias. El quilate, con q, indica la pureza del oro: 18K, 14K, 10K. El kilate, con k, es una unidad de peso para gemas y equivale a 0.2 gramos. Un diamante de un kilate no tiene nada que ver con un anillo de 18 quilates.

Cuando alguien dice "oro de 18 kilates", probablemente quiere decir 18 quilates. Pero en un contexto técnico la diferencia importa. Si estás comprando una piedra, pregunta su peso en kilates. Si estás comprando oro, pregunta su pureza en quilates.

## Para no equivocarte

- Oro: quilate, pureza, porcentaje.
- Piedras: kilate, peso, 0.2 gramos.
- Una joya puede tener oro de 18 quilates y una piedra de 2 kilates.

La precisión en el lenguaje te ayuda a negociar mejor. Si el vendedor mezcla los términos, pide que aclare. No es ser quisquilloso; es entender qué estás pagando.
`,
    '2026-10-19',
  ),
  post(
    'como-guardar-oro-en-casa',
    'Cómo guardar oro en casa sin obsesionarte',
    'No hace falta una caja fuerte de película. Lo importante es separar, proteger y no contar dónde está.',
    ['seguridad', 'cuidados'],
    [8, 9],
    `
Guardar oro en casa es común, pero muchos lo hacen mal. El error más frecuente es tener todas las piezas juntas en un mismo lugar visible o predecible. Si alguien entra, se lleva todo de una vez. El segundo error es guardar las piezas sueltas, donde se rayan entre sí.

Lo básico es separar por uso y por valor. Lo que usas a diario puede estar en un joyero; lo que no usas, en un lugar discreto. Usa bolsas de tela o compartimentos individuales para evitar roces. No guardes oro cerca de productos de limpieza ni en baños húmedos.

## Medidas que funcionan

- No publiques fotos de tus piezas en redes.
- No le cuentes a muchas personas dónde guardas.
- Ten una lista actualizada, sin detalles excesivos.
- Revisa el escondite de vez en cuando.

Una caja fuerte pequeña puede ser útil, pero no es imprescindible. La discreción vale más que el candado. Y si tienes piezas de gran valor, considera si conviene tenerlas todas en casa.
`,
    '2026-10-15',
  ),
  post(
    'vender-a-joyero-o-a-particular',
    'Vender a un joyero o a un particular: ventajas y riesgos',
    'El joyero paga menos pero te da seguridad. El particular puede pagar más, aunque el proceso es más incierto.',
    ['vender', 'mercado'],
    [10],
    `
Vender a un joyero establecido suele ser más rápido. Ellos conocen el mercado, tienen balanza y pueden pagar en el momento. A cambio, aplican un margen porque necesitan ganar algo y asumir el riesgo de la pieza. Es normal que la oferta esté por debajo del precio de referencia.

Vender a un particular puede darte más dinero, sobre todo si la pieza gusta. Pero requiere más tiempo, más conversaciones y más cuidado. No hay un protocolo claro, y el riesgo de estafa o de regateo agresivo es mayor.

## Cómo elegir

- Si necesitas liquidez rápida, el joyero es más práctico.
- Si la pieza tiene diseño o valor especial, prueba con particulares.
- Compara siempre al menos tres ofertas.
- No entregues la pieza sin haber acordado el precio y la forma de pago.

No hay una opción universal. Lo que funciona para una persona puede no funcionar para otra. Lo importante es que la decisión sea tuya y que entiendas el costo de cada camino.
`,
    '2026-10-11',
  ),
  post(
    'por-que-el-oro-sube-cuando-el-dolar-se-mueve',
    'Por qué el oro sube cuando el dólar se mueve',
    'La relación entre ambos no es perfecta, pero existe. Entenderla te ayuda a interpretar las noticias sin sacar conclusiones apresuradas.',
    ['contexto', 'precio'],
    [11, 1],
    `
El oro y el dólar tienen una relación incómoda. En los mercados internacionales, cuando el dólar se fortalece, el oro tiende a bajar porque para quienes compran en otras monedas se vuelve más caro. Pero no siempre ocurre así. Las crisis, la inflación y la demanda de refugio pueden romper esa lógica.

En Cuba la relación es distinta. Aquí el oro se compra y se vende en un mercado informal donde la tasa del dólar importa mucho. Si el dólar sube, el precio en CUP del oro suele subir también, aunque el precio internacional no cambie. Si el dólar baja, el efecto puede ser el contrario.

## Lo que conviene mirar

- El precio internacional del oro.
- La tasa informal del dólar.
- La demanda local y la oferta de piezas.
- Las noticias económicas que afectan a ambos.

No saques conclusiones de un solo dato. Una subida del dólar no garantiza una subida inmediata del oro, y una bajada no garantiza lo contrario. El mercado tiene retrasos y excepciones.
`,
    '2026-10-07',
  ),
  post(
    'el-mercado-informal-no-es-una-casa-de-cambio',
    'El mercado informal no es una casa de cambio',
    'Comprar oro no es lo mismo que cambiar divisas. Mezclar ambos mercados te puede llevar a malas decisiones.',
    ['mercado', 'contexto'],
    [2],
    `
En Cuba se habla de "mercado informal" para muchas cosas: divisas, oro, productos. Pero cada mercado tiene sus reglas. El precio del dólar no se aplica automáticamente al oro, y el precio del oro no se aplica automáticamente a las joyas. Son referencias relacionadas, no equivalentes.

Cuando alguien te ofrece un precio "al cambio del dólar", pregunta qué tasa está usando y por qué. Puede ser una referencia razonable o puede ser una forma de confundirte. El oro tiene su propia oferta y demanda, y su valor por quilate no depende solo de la moneda.

## Para no mezclar

- Pide el precio por gramo de oro puro o del quilate real.
- Separa el valor del metal de otros componentes.
- Pregunta cómo se convierte a CUP si el pago es en moneda nacional.
- No aceptes una cifra global sin desglose.

La claridad es tu mejor herramienta. Si el vendedor no puede explicar de dónde sale el número, no es una operación transparente.
`,
    '2026-10-03',
  ),
  post(
    'como-calcular-el-valor-de-una-sortija',
    'Cómo calcular el valor de una sortija de oro',
    'Peso, quilate, piedras y estado. Te mostramos el orden correcto para estimar cuánto vale tu sortija.',
    ['calculadora', 'joyas'],
    [3, 4],
    `
Para calcular el valor de una sortija, empieza por el peso del oro. Pesa la pieza completa y luego identifica si hay partes que no son oro: piedras, esmalte, rellenos. Si no puedes separarlas, pide ayuda a un joyero. El peso que importa es el del metal precioso.

Después confirma el quilate. La marca interior puede orientarte, pero no siempre es confiable. Con el peso y el quilate, multiplica por el precio por gramo de ese quilate. Esa es la base. A partir de ahí, suma el valor de las piedras si las hay y resta el costo de reparaciones necesarias.

## Ejemplo de orden

1. Peso total.
2. Peso de partes no metálicas.
3. Peso del oro.
4. Quilate real.
5. Precio por gramo.
6. Valor de piedras y mano de obra.

No te quedes con el primer número que te den. Pide el desglose y compáralo con otras referencias. Una sortija puede valer más como joya que como metal, y eso solo se ve mirando el conjunto.
`,
    '2026-09-29',
  ),
  post(
    'que-llevar-a-una-cita-de-compra-de-oro',
    'Qué llevar a una cita para comprar oro',
    'Documentos, balanza, lupa y una idea clara del precio. Esta pequeña lista evita improvisaciones.',
    ['compra', 'seguridad'],
    [5],
    `
Si vas a comprar oro, llega preparado. No se trata de llevar un maletín de experto, sino de tener lo necesario para verificar lo básico. Una lupa de joyero, una balanza de precisión si tienes, y una lista con el precio de referencia del día. También conviene llevar una calculadora o el teléfono con batería.

Pregunta antes si el vendedor permite pruebas. Algunos no quieren ácido en sus piezas, y es comprensible. En ese caso, pide una verificación con rayos X en un tercero o acepta el riesgo con los ojos abiertos. No fuerces una prueba que pueda dañar la pieza sin acuerdo.

## No olvides

- Acordar el precio antes de cualquier prueba destructiva.
- Dejar constancia del acuerdo por escrito.
- Llevar el dinero justo o confirmar el método de pago.
- Ir acompañado si la operación es grande.

La preparación reduce la ansiedad y mejora la negociación. Cuando ambas partes saben qué esperar, la conversación se centra en el precio y no en los nervios.
`,
    '2026-09-25',
  ),
  post(
    'senales-de-una-estafa-en-el-mercado-de-oro',
    'Señales de una estafa en el mercado de oro',
    'No todas las estafas son evidentes. Estas actitudes y promesas deberían encender una alarma.',
    ['seguridad', 'mercado'],
    [6, 7],
    `
La estafa más común no es la pieza falsa, sino la presión. Alguien te ofrece un precio excelente, pero solo si decides ahora. Te dice que hay otra persona interesada, que el mercado va a cambiar, que no puede esperar. Esa urgencia existe para que no pienses.

Otra señal es la falta de transparencia en el peso o en el quilate. Si no te dejan pesar, si cambian de balanza, si evitan hablar del quilate, desconfía. También es mala señal que insistan en verse en un lugar apartado o que pidan adelantos.

## Alarmas claras

- Precio muy por encima o por debajo del mercado.
- Prisa para cerrar.
- Negativa a mostrar documentos o identidad.
- Cambio de condiciones a última hora.
- Pago con billetes falsos o transferencias dudosas.

Si algo no cuadra, vete. No tienes que explicar nada. La mejor operación es la que no te deja con un problema. Y si ya ocurrió, guarda pruebas y denuncia.
`,
    '2026-09-21',
  ),
  post(
    'el-precio-de-la-plata-no-es-el-del-oro',
    'El precio de la plata no es el del oro',
    'Aunque se parezcan, son mercados distintos. Confundirlos puede hacerte pagar de más o vender mal.',
    ['plata', 'conceptos'],
    [8],
    `
La plata y el oro comparten la categoría de metales preciosos, pero tienen precios muy diferentes. La plata es más abundante y su valor por gramo es mucho menor. Una pieza de plata puede parecer oro por el color, sobre todo si está bañada, pero no lo es.

Si estás comprando, revisa las marcas. La plata suele llevar sellos como 925, 950 o "sterling". El oro lleva 750, 585, 417, entre otros. También puedes hacer una prueba con ácido específico para cada metal.

## Diferencias prácticas

- El oro es más denso y pesa más por volumen.
- La plata se empaña con el tiempo; el oro no.
- El precio de la plata es más volátil en porcentaje.
- Las piezas bañadas de oro sobre plata son comunes.

No pagues precio de oro por una pieza de plata. Y si vendes, no aceptes precio de plata por oro. La confusión es una de las formas más simples de perder dinero.
`,
    '2026-09-17',
  ),
  post(
    'monedas-de-oro-valor-numismatico',
    'Monedas de oro: cuando el valor no es solo el metal',
    'Una moneda puede valer mucho más que su peso en oro. El estado, la rareza y la demanda coleccionista mandan.',
    ['monedas', 'coleccionismo'],
    [9, 10],
    `
Una moneda de oro tiene dos valores: el del metal y el numismático. El primero se calcula por peso y quilate. El segundo depende de la rareza, el estado de conservación, la época y la demanda de coleccionistas. Una moneda común puede venderse por su oro; una rara puede multiplicar esa cifra.

Si heredaste monedas, no las limpies con productos abrasivos. El brillo artificial puede reducir su valor numismático. Guárdalas en fundas adecuadas y manipúlalas lo menos posible. Antes de vender, consulta a un numismático.

## Qué revisar

- Año y casa de acuñación.
- Estado de conservación.
- Si ha sido limpiada o alterada.
- Si hay certificado de autenticidad.

No todas las monedas antiguas son valiosas. Muchas se acuñaron en grandes cantidades. La única forma de saberlo es investigar o consultar a alguien con experiencia. Vender por peso sin averiguar puede ser un error caro.
`,
    '2026-09-13',
  ),
  post(
    'relojes-de-oro-no-todo-es-chatarra',
    'Relojes de oro: no todo es chatarra',
    'Un reloj puede valer por el oro, por la marca o por ambos. Antes de fundirlo, averigua qué tienes.',
    ['relojes', 'joyas'],
    [11],
    `
Un reloj de oro no es solo un montón de metal. Si es de una marca reconocida, puede tener valor de colección muy superior al del oro. Incluso los relojes antiguos de marcas menos conocidas pueden interesar a coleccionistas por su mecanismo o su historia.

Antes de venderlo como chatarra, identifica la marca, el modelo y el número de serie. Revisa si funciona o si tiene arreglo. Un reloj parado puede valer más que uno funcionando si es raro. Y un reloj con la esfera original conserva más valor que uno restaurado.

## Pasos previos

- No lo abras ni lo limpies por dentro.
- Haz fotos claras de la esfera, la parte trasera y la corona.
- Consulta a un relojero o coleccionista.
- Compara precios de modelos similares.

Fundir un reloj valioso es irreversible. Dedica un día a investigar. La diferencia puede ser enorme y no hay forma de recuperar la pieza después.
`,
    '2026-09-09',
  ),
  post(
    'dientes-de-oro-mitos-y-realidad',
    'Dientes de oro: mitos y realidad',
    'Se habla mucho y se sabe poco. Esto es lo que realmente importa si tienes una pieza dental de oro.',
    ['curiosidades', 'oro'],
    [12],
    `
El oro se ha usado en odontología por su resistencia y su compatibilidad con el cuerpo. Una corona o un empaste de oro puede contener una cantidad apreciable de metal, pero no suele ser oro puro. La aleación incluye otros metales para darle dureza.

Si tienes una pieza dental de oro y quieres venderla, pide que la analicen. El quilate puede variar y el peso es pequeño. No esperes el mismo precio que por una joya. Además, hay que retirar restos de otros materiales antes de pesarla.

## Lo que conviene saber

- No todo lo amarillo en odontología es oro.
- El quilate suele ser menor que en joyería.
- El peso por pieza es reducido.
- La extracción debe hacerla un profesional.

No es un mito que tenga valor, pero tampoco es una mina. Si te ofrecen una cifra muy alta sin analizar, desconfía. Como siempre, la verificación manda.
`,
    '2026-09-05',
  ),
  post(
    'como-limpiar-oro-sin-danarlo',
    'Cómo limpiar oro sin dañarlo',
    'Agua tibia, jabón neutro y un paño suave. Casi todo lo demás es innecesario o riesgoso.',
    ['cuidados', 'joyas'],
    [1],
    `
El oro macizo no se oxida, pero se ensucia. El sudor, la crema y el polvo se acumulan en las zonas difíciles y le quitan brillo. Para limpiarlo, basta con agua tibia, un poco de jabón neutro y un cepillo de cerdas suaves. Enjuaga bien y seca con un paño que no deje pelusa.

Evita el cloro, los limpiadores abrasivos y los productos con amoníaco fuerte. También evita el cepillado enérgico sobre piedras o esmalte. Si la pieza tiene perlas, no la sumerjas. Las perlas son delicadas y el agua puede dañarlas.

## Lo que no debes hacer

- Usar pasta de dientes como abrasivo.
- Hervir la pieza.
- Limpiar con lejía.
- Guardar húmeda.

Si la pieza tiene mucho tiempo sin limpiarse o tiene rincones complicados, llévala a un joyero. Una limpieza profesional con ultrasonido puede ser segura, pero no para todas las piedras. Pregunta antes.
`,
    '2026-09-01',
  ),
  post(
    'el-oro-blanco-y-el-rodio',
    'El oro blanco y el rodio: lo que hay debajo del brillo',
    'El oro blanco no siempre es blanco por dentro. El rodio es una capa que se desgasta y hay que renovar.',
    ['joyas', 'cuidados'],
    [2, 3],
    `
El oro blanco se consigue aleando oro con metales como el paladio o la plata, y a veces se recubre con rodio para darle un blanco más brillante. Esa capa de rodio se desgasta con el uso, sobre todo en anillos. Cuando se va, aparece un tono amarillento o grisáceo debajo.

Si tu anillo de oro blanco empieza a verse amarillo, no está dañado. Solo necesita un nuevo baño de rodio. Es un proceso rápido y relativamente económico. La frecuencia depende del uso: un anillo de compromiso puede necesitarlo cada año o dos.

## Antes de comprar

- Pregunta si la pieza es oro blanco macizo o bañada.
- Pregunta si lleva rodio y cuándo se recomienda renovarlo.
- Revisa el color en zonas de roce.

No confundas oro blanco con platino ni con acero. Son materiales distintos y precios distintos. Si el vendedor no sabe explicar qué es, busca otra opinión.
`,
    '2026-08-28',
  ),
  post(
    'que-es-el-oro-laminado',
    'Qué es el oro laminado y cómo reconocerlo',
    'El laminado tiene una capa de oro más gruesa que el baño, pero sigue sin ser macizo. Te explicamos la diferencia.',
    ['conceptos', 'compra'],
    [4],
    `
El oro laminado, también llamado "gold filled", se fabrica uniendo una capa de oro a un metal base mediante calor y presión. La capa es más gruesa que en un baño común, por eso dura más. Pero no es oro macizo y no se paga como tal.

La diferencia con el baño está en el porcentaje de oro. El laminado suele tener al menos 5% de oro en peso, aunque las definiciones varían. El baño puede ser una capa microscópica. Aun así, ningún laminado equivale a una pieza de 14K o 18K maciza.

## Cómo identificarlo

- Busca sellos como "gold filled", "GF" o "14/20".
- Mira los bordes y zonas de desgaste.
- Pesa la pieza y compara con una maciza similar.
- Pide una prueba profesional si la compra es importante.

El laminado puede ser una buena opción para joyería de uso diario a menor precio. Lo que no debe pasar es que te lo vendan como oro macizo. Pregunta siempre.
`,
    '2026-08-24',
  ),
  post(
    'como-se-prueba-el-oro-con-acido',
    'Cómo se prueba el oro con ácido',
    'La prueba de ácido sigue siendo útil, pero tiene límites. Así funciona y esto es lo que debes exigir.',
    ['pruebas', 'seguridad'],
    [5, 6],
    `
La prueba de ácido consiste en hacer una pequeña marca en la pieza y aplicar una gota de ácido específico para un quilate determinado. Si la marca resiste, el oro tiene al menos esa pureza. Si se disuelve o cambia de color, es de menor quilate o no es oro.

Es una prueba destructiva en miniatura: deja una marca que a veces se puede pulir. Por eso debe hacerse con permiso y en una zona poco visible. Un joyero experimentado sabe cómo minimizar el daño.

## Lo que debes exigir

- Que la prueba se haga delante de ti.
- Que usen el ácido correspondiente al quilate declarado.
- Que revisen varias zonas, no solo una.
- Que expliquen el resultado.

La prueba de ácido no detecta piezas bañadas gruesas con total seguridad, ni distingue bien algunas aleaciones. Para operaciones grandes, la fluorescencia de rayos X es más precisa y no daña la pieza. Pregunta qué método usan.
`,
    '2026-08-20',
  ),
  post(
    'el-iman-no-detecta-todo-el-oro-falso',
    'El imán no detecta todo el oro falso',
    'Que una pieza no se pegue al imán no significa que sea oro. Te explicamos por qué esta prueba es solo un filtro.',
    ['pruebas', 'seguridad'],
    [7],
    `
El imán es la prueba casera más popular. Funciona porque el oro no es magnético, igual que el cobre, el latón y la plata. Si una pieza se pega con fuerza, probablemente contiene hierro o níquel. Pero si no se pega, no confirma nada.

Muchas falsificaciones usan metales no magnéticos. Una pieza de latón bañada en oro no se pega al imán y puede engañar a quien solo hace esa prueba. Por eso el imán sirve para descartar ciertos falsos, no para confirmar verdaderos.

## Pruebas complementarias

- Peso y densidad.
- Marca y coherencia del quilate.
- Prueba de ácido o rayos X.
- Revisión de zonas de desgaste.

Usa el imán como primer filtro, nunca como veredicto. Si la operación es importante, combina varias pruebas. La desconfianza metódica es mejor que la confianza ciega.
`,
    '2026-08-16',
  ),
  post(
    'por-que-una-pieza-pesa-menos-de-lo-que-dice',
    'Por qué una pieza pesa menos de lo que dice',
    'El desgaste, los rellenos y las partes no metálicas explican muchas diferencias de peso. Aprende a detectarlas.',
    ['peso', 'joyas'],
    [8],
    `
Es común que una pieza pese menos de lo que su propietario recuerda. El oro se desgasta con los años, sobre todo en anillos y cadenas finas. También puede tener rellenos, soldaduras o partes huecas que no se ven a simple vista.

En joyería antigua es frecuente encontrar piezas huecas para ahorrar metal. Una pulsera puede parecer maciza y ser una lámina doblada. Si la pesas y comparas con su volumen, la diferencia se nota. Un joyero puede confirmarlo.

## Causas habituales

- Desgaste por uso diario.
- Piezas huecas o con relleno.
- Soldaduras de otro metal.
- Piedras o esmalte que no se contaron.
- Balanzas mal calibradas.

Antes de acusar a alguien de engaño, verifica. La memoria del peso suele fallar. Y si la diferencia es grande, pide una segunda opinión con una balanza confiable.
`,
    '2026-08-12',
  ),
  post(
    'comprar-regalos-de-oro-en-cuba',
    'Comprar regalos de oro en Cuba sin pagar de más',
    'Un regalo de oro no tiene que ser caro para ser bueno. Estas ideas te ayudan a elegir con cabeza.',
    ['compra', 'regalos'],
    [9, 10],
    `
Regalar oro es una tradición en muchas familias cubanas. Pero no hace falta comprar la pieza más grande ni la más cara. Un arete pequeño, una cadena fina o un anillo sencillo pueden tener más valor afectivo que una pieza ostentosa.

Antes de comprar, piensa en la persona. ¿Usa joyas a diario? ¿Prefiere algo discreto o llamativo? ¿Tiene alergias a algún metal? Un regalo que no se puede usar es dinero perdido, por bonito que sea.

## Consejos prácticos

- Elige 14K o 18K según el uso.
- Evita piezas demasiado finas para uso diario.
- Pregunta por el cambio o la garantía.
- Guarda la información del quilate y el peso.

No compres solo por el precio. Un regalo de oro se conserva muchos años, y la calidad importa. Si puedes, lleva a la persona contigo o pregunta sus preferencias sin revelar la sorpresa.
`,
    '2026-08-08',
  ),
  post(
    'encargar-una-joya-precio-y-tiempos',
    'Encargar una joya: precio y tiempos',
    'Un diseño a medida tiene ventajas, pero también costos que no siempre se explican. Esto es lo que debes preguntar.',
    ['joyas', 'encargos'],
    [11],
    `
Encargar una joya permite tener algo único, pero el proceso es más largo que comprar una pieza terminada. El precio incluye el metal, la mano de obra, el diseño y, si hay piedras, su valor. También puede incluir un molde o un prototipo.

Pide un presupuesto desglosado. No todos los talleres lo hacen, pero es la mejor forma de comparar. Pregunta cuánto tiempo tomará, qué pasa si el resultado no te gusta y si hay garantía por defectos de fabricación.

## Antes de encargar

- Lleva referencias visuales claras.
- Confirma el quilate y el peso estimado.
- Pregunta por el costo de cambios.
- Deja por escrito el acuerdo.

Un encargo puede salir muy bien o convertirse en un dolor de cabeza. La diferencia suele estar en la comunicación. Si el taller no responde preguntas antes de cobrar, difícilmente lo hará después.
`,
    '2026-08-04',
  ),
  post(
    'el-oro-como-ahorro-a-largo-plazo',
    'El oro como ahorro a largo plazo',
    'Tener oro puede proteger valor, pero no es una inversión mágica. Estas son sus ventajas y sus límites.',
    ['inversión', 'ahorro'],
    [12, 1],
    `
El oro se ha usado como reserva de valor durante siglos. En épocas de inflación o incertidumbre, muchas personas buscan refugiarse en él. En Cuba, además, tiene una ventaja práctica: es fácil de guardar y de transportar en pequeñas cantidades.

Pero el oro no genera intereses ni dividendos. Su precio puede quedarse plano durante años, y venderlo rápido puede obligarte a aceptar un descuento. Tampoco es divisible con facilidad: una pieza grande vale mucho, pero no puedes vender un gramo sin cortarla.

## Lo que conviene tener claro

- El oro protege valor, no produce renta.
- El precio puede subir o bajar.
- La liquidez depende del mercado local.
- El costo de compra y venta reduce la ganancia.

Si decides ahorrar en oro, hazlo con una parte de tus recursos, no con todo. Y prefiere piezas fáciles de vender. La flexibilidad vale tanto como el metal.
`,
    '2026-07-31',
  ),
  post(
    'cuanto-oro-tener-en-casa',
    'Cuánto oro conviene tener en casa',
    'No hay una cifra universal, pero sí criterios para decidir cuánto guardar y cuánto diversificar.',
    ['ahorro', 'seguridad'],
    [2],
    `
La cantidad de oro que conviene tener en casa depende de tu situación, no de una regla fija. Si tienes piezas de uso diario, es normal tenerlas cerca. Si tienes lingotes o piezas de gran valor, quizá convenga repartir el riesgo.

Piensa en tres factores: el valor total, la facilidad de reemplazo y la seguridad de tu vivienda. Guardar todo en un mismo lugar es cómodo, pero también concentra el riesgo. Repartir entre varios escondites o entre casa y un familiar de confianza puede ser más prudente.

## Criterios útiles

- No guardes más de lo que puedas perder sin arruinarte.
- No cuentes a nadie el valor exacto.
- Revisa periódicamente que todo esté donde debe.
- Considera el seguro si el valor es alto.

No existe un número correcto. Lo importante es que la decisión sea consciente y que no te impida dormir. El oro debe darte tranquilidad, no angustia.
`,
    '2026-07-27',
  ),
  post(
    'vender-en-cuotas-o-de-una-vez',
    'Vender en cuotas o de una vez: qué conviene',
    'El pago fraccionado puede parecer atractivo, pero cambia el riesgo. Analiza ambas opciones antes de aceptar.',
    ['vender', 'negociación'],
    [3],
    `
Cuando vendes oro, lo normal es cobrar de una vez. Pero a veces te ofrecen pagar en cuotas, sobre todo si el comprador no tiene todo el efectivo. La oferta puede ser tentadora si el precio total es mejor, pero implica un riesgo adicional.

Si aceptas cuotas, deja claro el monto, las fechas y qué pasa si hay un retraso. ¿La pieza queda en garantía? ¿Puedes recuperarla? ¿Hay un interés? Sin acuerdo escrito, cualquier problema se vuelve una discusión.

## Antes de aceptar

- Calcula cuánto recibirás y cuándo.
- Pregunta qué garantía tienes si no pagan.
- No entregues la pieza completa sin pago inicial.
- Considera si el riesgo justifica la diferencia.

En general, el pago inmediato es más seguro. Si el comprador es de confianza y el acuerdo es claro, las cuotas pueden funcionar. Pero no sacrifiques la seguridad por unos pesos más.
`,
    '2026-07-23',
  ),
  post(
    'el-papel-del-whatsapp-en-el-mercado',
    'El papel del WhatsApp en el mercado del oro',
    'Las redes sociales cambiaron la forma de comprar y vender. También abrieron la puerta a nuevos riesgos.',
    ['mercado', 'tecnología'],
    [4, 5],
    `
WhatsApp se ha convertido en la vitrina del mercado informal cubano. En grupos y estados se publican piezas, precios y ofertas. Es rápido, directo y permite llegar a personas que no están cerca. Pero también es un espacio donde la información se mezcla y la verificación es escasa.

Antes de cerrar una operación por WhatsApp, confirma la identidad del vendedor, pide fotos claras y verifica el peso y el quilate en persona. No envíes dinero por adelantado a alguien que no conoces. Y desconfía de las ofertas que llegan sin contexto.

## Buenas prácticas

- Pide fotos con luz natural y varios ángulos.
- Confirma el peso con una balanza.
- Acuerda el lugar en un sitio público.
- Guarda la conversación como respaldo.

La tecnología facilita el contacto, no reemplaza el criterio. La misma herramienta que te conecta con un buen comprador puede conectarte con un estafador. La diferencia está en cómo la usas.
`,
    '2026-07-19',
  ),
  post(
    'como-hacer-fotos-que-vendan-una-pieza',
    'Cómo hacer fotos que vendan una pieza de oro',
    'La foto correcta no exagera: muestra el estado real. Estas pautas mejoran tus anuncios sin engañar.',
    ['fotos', 'vender'],
    [6],
    `
Una buena foto vende más que un texto largo. Para una pieza de oro, busca luz natural indirecta y un fondo neutro. Evita el flash directo, que borra los detalles y exagera el brillo. Toma una foto general, una del cierre o la marca, y otra de cualquier detalle relevante.

No ocultes golpes ni desgaste. Si la pieza tiene una reparación, muéstrala. La honestidad reduce las discusiones y te ahorra tiempo. Un comprador que ve el estado real no se sentirá engañado y estará más dispuesto a cerrar.

## Tomas que conviene incluir

- Pieza completa sobre fondo liso.
- Detalle de la marca o sello.
- Cierre, broche o zona de desgaste.
- Escala con una regla o moneda.
- Peso si tienes una balanza.

No uses filtros que cambien el color. El oro tiene un tono reconocible y los compradores experimentados lo notan. Es mejor una foto menos espectacular pero fiel.
`,
    '2026-07-15',
  ),
  post(
    'descripcion-honesta-de-una-pieza',
    'Cómo describir una pieza de oro con honestidad',
    'Un anuncio claro vende mejor y evita conflictos. Estos son los datos que no pueden faltar.',
    ['vender', 'anuncios'],
    [7, 8],
    `
Un anuncio de oro debe responder las preguntas antes de que las hagan. Incluye el quilate, el peso, el tipo de pieza, el estado y si tiene piedras o partes no metálicas. Si hay una reparación, dilo. Si el cierre no es original, dilo.

No uses expresiones vagas como "oro puro" o "de ley" sin especificar. Tampoco prometas lo que no puedes comprobar. Un comprador informado agradece la precisión y desconfía de los anuncios demasiado perfectos.

## Datos imprescindibles

- Quilate y peso.
- Medidas o longitud.
- Estado general y detalles.
- Piedras y su condición.
- Ciudad o zona de encuentro.
- Forma de contacto.

Una descripción honesta no reduce el precio; reduce los problemas. El comprador correcto valorará la transparencia y la operación será más rápida.
`,
    '2026-07-11',
  ),
  post(
    'negociar-sin-pelear-en-el-mercado-del-oro',
    'Negociar sin pelear en el mercado del oro',
    'El regateo es normal, pero tiene límites. Estas tácticas te ayudan a conseguir un mejor precio sin desgastarte.',
    ['negociación', 'vender'],
    [9],
    `
Negociar no es discutir. Es entender qué quiere la otra parte y buscar un punto medio. En el oro, el comprador quiere margen y el vendedor quiere el mejor precio. Ambos saben que hay un rango razonable.

Empieza por informarte. Si conoces el precio de referencia y el estado de tu pieza, puedes defender una cifra con argumentos. Escucha la oferta, pregunta cómo llegó a ella y responde con datos, no con orgullo.

## Tácticas que funcionan

- Pide el desglose del precio.
- Compara con otras ofertas reales.
- No muestres urgencia.
- Estate dispuesto a irte.
- Cierra solo cuando el acuerdo te convenza.

Levantarse de la mesa es una opción legítima. Si el comprador no mejora la oferta y tú no estás cómodo, no hay trato. Siempre habrá otra oportunidad.
`,
    '2026-07-07',
  ),
  post(
    'que-pasa-despues-de-vender-tu-oro',
    'Qué pasa después de vender tu oro',
    'La operación no termina cuando recibes el dinero. Estos pasos te protegen y te ayudan a cerrar bien.',
    ['vender', 'seguridad'],
    [10],
    `
Después de vender, guarda la constancia de la operación. Un mensaje, un recibo simple o una foto del acuerdo sirven. No siempre se necesita un documento formal, pero tener algo por escrito evita malentendidos posteriores.

Cuenta el dinero antes de irte y verifica que no falte nada. Si recibes transferencia, confirma que el saldo esté disponible, no solo que la operación aparezca como enviada. Si hay billetes, revisa que sean auténticos.

## Cierre ordenado

- Guarda el comprobante y el contacto.
- Anota el peso y el precio final.
- Actualiza tu inventario si llevas uno.
- No publiques la venta con detalles sensibles.

Si vendiste una pieza heredada, tómate un tiempo antes de decidir qué hacer con el dinero. Las decisiones impulsivas después de una venta suelen arrepentirse. La operación ya está hecha; ahora piensa con calma.
`,
    '2026-07-03',
  ),
  post(
    'el-oro-y-las-herencias-como-evitar-conflictos',
    'El oro y las herencias: cómo evitar conflictos',
    'Las joyas familiares suelen generar más discusiones que los bienes grandes. Hablar a tiempo ayuda.',
    ['herencias', 'familia'],
    [11, 12],
    `
Cuando una familia hereda joyas, el valor económico no siempre es lo más importante. Una pieza puede tener un significado especial para alguien y ser indiferente para otro. Si no se habla antes, las suposiciones generan conflictos.

Lo más sano es hacer un inventario con fotos y una descripción de cada pieza. Luego, conversar sobre quién quiere qué y por qué. No se trata de repartir por precio, sino de llegar a un acuerdo que todos puedan aceptar.

## Pasos que ayudan

- Hacer el inventario cuanto antes.
- Separar valor sentimental y valor de mercado.
- Escuchar a cada persona de la familia.
- Dejar el acuerdo por escrito.

Si hay desacuerdo, una tasación independiente puede servir de base. Pero ninguna tasación resuelve un conflicto emocional. La conversación es la parte más importante.
`,
    '2026-06-29',
  ),
  post(
    'como-dividir-una-herencia-de-joyas',
    'Cómo dividir una herencia de joyas sin perder la calma',
    'Repartir piezas únicas es difícil. Estos métodos prácticos facilitan el proceso y reducen la tensión.',
    ['herencias', 'familia'],
    [1, 2],
    `
Dividir joyas entre varias personas es complicado porque cada pieza es distinta. Un método común es hacer turnos: cada persona elige una pieza, en orden, hasta agotar el inventario. Si hay piezas de valor muy desigual, se pueden agrupar en lotes.

Otro método es vender todo y repartir el dinero. Es más simple, pero puede dejar a alguien sin una pieza que quería. Antes de decidir, pregunten si alguien tiene un interés especial en algo. A veces una pieza de poco valor económico es la más importante para una persona.

## Reglas claras

- Inventario completo y fotos.
- Turnos acordados al azar.
- Valoración neutral de las piezas.
- Acta firmada por todos.

El objetivo no es que todos reciban exactamente lo mismo, sino que nadie se sienta ignorado. La flexibilidad y la honestidad valen más que cualquier regla rígida.
`,
    '2026-06-25',
  ),
  post(
    'oro-para-hombres-cadenas-y-anillos',
    'Oro para hombres: cadenas y anillos que envejecen bien',
    'Las piezas masculinas también tienen sus trucos. El grosor, el cierre y el uso diario marcan la diferencia.',
    ['joyas', 'estilo'],
    [3, 4],
    `
Las cadenas y anillos de oro para hombre suelen estar sometidos a más desgaste. Una cadena fina puede romperse con el uso diario, y un anillo demasiado delgado puede deformarse. Si buscas una pieza para todos los días, prioriza la resistencia.

El cierre es clave. Los cierres de langosta son seguros, pero pueden engancharse. Los cierres de resorte son cómodos, aunque se desgastan. Pregunta por el tipo de cierre y revisa que funcione bien antes de comprar.

## Qué mirar

- Grosor y peso de la cadena.
- Tipo de cierre y su resistencia.
- Acabado y facilidad de limpieza.
- Talla y comodidad del anillo.

No elijas solo por el diseño. Una pieza que no resiste el uso diario termina guardada. La mejor joya es la que puedes llevar sin preocuparte todo el tiempo.
`,
    '2026-06-21',
  ),
  post(
    'aros-pulseras-y-esclavas-cuidados-basicos',
    'Aros, pulseras y esclavas: cuidados básicos',
    'Cada tipo de joya tiene sus puntos débiles. Conocerlos alarga la vida de tus piezas.',
    ['cuidados', 'joyas'],
    [5],
    `
Los aros suelen perder el broche o doblarse en el pasador. Las pulseras finas se enganchan y se rompen. Las esclavas, al ser rígidas, pueden deformarse si se fuerzan. Cada pieza tiene un punto vulnerable que conviene revisar.

Haz una revisión periódica. Abre y cierra los broches, mira si hay holgura, revisa las soldaduras. Si algo se siente flojo, llévalo a un joyero antes de que se rompa. Una reparación pequeña es más barata que una pieza perdida.

## Rutina sencilla

- Revisa cierres cada mes.
- Guarda cada pieza por separado.
- Quita las joyas antes de dormir o hacer deporte.
- Limpia con jabón neutro.

No hace falta obsesionarse. Con un poco de cuidado, una pieza puede durar décadas. El desgaste es normal; la negligencia no.
`,
    '2026-06-17',
  ),
  post(
    'el-oro-en-la-santeria',
    'El oro en la santería: uso y respeto',
    'Las piezas religiosas tienen un valor que va más allá del metal. Venderlas exige una conversación distinta.',
    ['cultura', 'joyas'],
    [6, 7],
    `
En Cuba, el oro aparece en collares, pulseras e insignias religiosas. Para muchas personas, estas piezas no son solo joyas: tienen un significado espiritual y un uso ritual. Su valor no se mide únicamente por el peso.

Si heredaste o recibiste una pieza de este tipo, piensa antes de venderla. Habla con la familia, con alguien de la comunidad religiosa o con la persona que te la entregó. A veces la pieza debe quedarse en la familia o recibir un destino específico.

## Antes de decidir

- Pregunta por el origen y el uso de la pieza.
- Respeta las creencias de quien la usó.
- No la vendas sin consultar a quienes la consideran importante.
- Si decide venderla, hazlo con transparencia.

El mercado puede ponerle un precio al oro, pero no al significado. La decisión debe incluir ambas dimensiones.
`,
    '2026-06-13',
  ),
  post(
    'joyas-con-historia-familiar',
    'Joyas con historia familiar: conservar más allá del metal',
    'Una pieza antigua puede valer poco por peso y mucho por memoria. Cómo decidir qué hacer con ella.',
    ['herencias', 'cultura'],
    [8],
    `
Una joya familiar guarda historias que no aparecen en una tasación. Quién la usó, en qué momento, por qué se conservó. Esas historias son parte del valor, aunque no se puedan convertir en dinero.

Si la pieza está deteriorada, considera restaurarla antes de venderla. A veces una limpieza y una soldadura devuelven la pieza a la vida. Otras veces el deterioro es parte de su historia y conviene dejarlo.

## Formas de conservar la memoria

- Haz una foto y escribe lo que sabes de la pieza.
- Pregunta a los mayores por su origen.
- Guárdala en un lugar seguro.
- Si la vendes, documenta su historia.

No todas las joyas antiguas tienen valor comercial. Pero muchas tienen un valor que no se recupera una vez que se pierden. Decide con información y con tiempo.
`,
    '2026-06-09',
  ),
  post(
    'como-elegir-un-taller-de-joyeria',
    'Cómo elegir un taller de joyería de confianza',
    'No todos los talleres trabajan igual. Estas preguntas te ayudan a distinguir uno serio de uno improvisado.',
    ['talleres', 'reparaciones'],
    [9, 10],
    `
Un buen taller no tiene que ser grande ni lujoso. Lo importante es que explique lo que va a hacer, dé un presupuesto claro y no prometa milagros. Pregunta si trabajan con oro, si hacen soldaduras y si tienen experiencia con el tipo de pieza que llevas.

Pide referencias. En Cuba, la recomendación de alguien de confianza vale mucho. También puedes pedir ver trabajos anteriores o preguntar por la garantía. Un taller serio no se molesta por esas preguntas.

## Señales de confianza

- Presupuesto por escrito.
- Explicación clara del proceso.
- Tiempo de entrega realista.
- Garantía por defectos.
- Taller visible y ordenado.

Desconfía de quien pide la pieza sin dar recibo o de quien cambia el precio a mitad del trabajo. La confianza se construye con transparencia, no con promesas.
`,
    '2026-06-05',
  ),
  post(
    'reparaciones-que-no-valen-la-pena',
    'Reparaciones que no valen la pena',
    'No todo se puede arreglar. Estas situaciones suelen costar más de lo que la pieza vale.',
    ['reparaciones', 'decisiones'],
    [11],
    `
Algunas reparaciones son sencillas y otras son un pozo sin fondo. Una pieza muy fina con múltiples roturas puede necesitar más soldadura que metal original. Una joya con piedras dañadas puede costar más restaurarla que comprar una nueva.

Antes de aceptar un presupuesto, pregunta cuánto valdrá la pieza después de la reparación. Si el costo se acerca al valor de una pieza similar en buen estado, no tiene sentido. A veces es mejor vender como metal o guardar como recuerdo.

## Casos frecuentes

- Cadenas finas con varias roturas.
- Anillos con piedras rotas.
- Piezas huecas muy abolladas.
- Cierres sustituidos varias veces.

No todas las piezas están hechas para durar para siempre. Reconocer el final de su vida útil también es parte del cuidado.
`,
    '2026-06-01',
  ),
  post(
    'el-precio-de-la-mano-de-obra-en-joyeria',
    'El precio de la mano de obra en joyería',
    'El oro no lo es todo. El trabajo del joyero tiene un valor que a veces sorprende. Aprende a leerlo.',
    ['joyas', 'precio'],
    [12, 1],
    `
Cuando encargas o reparas una joya, pagas por el metal y por el trabajo. La mano de obra incluye el diseño, el corte, la soldadura, el pulido y el control de calidad. En piezas complejas, puede superar el valor del oro.

No compares solo el precio del gramo. Pregunta cuánto corresponde a material y cuánto a trabajo. Un taller que cobra más puede estar usando mejor técnica o dedicando más tiempo. Uno que cobra muy poco puede estar ahorrando en detalles que afectan la durabilidad.

## Cómo evaluar un presupuesto

- Pide el desglose de material y mano de obra.
- Pregunta qué incluye el precio.
- Compara con otros talleres.
- Revisa la calidad del acabado.

La joyería es un oficio. Pagar por un trabajo bien hecho no es un lujo; es una forma de proteger la pieza y tu dinero.
`,
    '2026-05-28',
  ),
  post(
    'errores-al-vender-oro-por-primera-vez',
    'Errores al vender oro por primera vez',
    'La primera venta suele estar llena de dudas. Evita estos tropiezos y negocia con más seguridad.',
    ['vender', 'consejos'],
    [2, 3],
    `
El primer error es no informarse. Muchas personas venden al primer comprador que encuentran porque no saben cuánto vale su pieza. Dedica un día a comparar precios y entender el quilate. La información es la mejor defensa contra una oferta baja.

El segundo error es mezclar todas las piezas. No es lo mismo vender una cadena rota que una joya en buen estado. Separa por valor y por estado. El tercer error es aceptar prisa. Si te presionan, respira.

## Errores comunes

- No pesar la pieza antes.
- No confirmar el quilate.
- Aceptar el primer precio.
- Vender sin comparar.
- No guardar constancia.

Vender oro no tiene que ser complicado. Con calma y datos, puedes obtener un precio justo y evitar arrepentimientos.
`,
    '2026-05-24',
  ),
  post(
    'preguntas-que-debes-hacer-al-comprador',
    'Preguntas que debes hacer antes de vender a un comprador',
    'Una conversación de cinco minutos puede evitar un mal negocio. Estas preguntas ordenan la negociación.',
    ['vender', 'negociación'],
    [4],
    `
Antes de cerrar, pregunta cómo calcula el precio. ¿Usa el quilate real o una tabla genérica? ¿Cómo convierte a CUP? ¿Incluye alguna comisión? Las respuestas te dicen si estás ante alguien transparente o ante alguien que improvisa.

Pregunta también por la forma de pago y el tiempo. Si es en efectivo, confirma dónde y cuándo. Si es transferencia, verifica que el dinero esté disponible. Y pregunta qué pasa si la pieza tiene un problema después de la venta.

## Preguntas clave

- ¿Cómo llegaste a este precio?
- ¿Qué quilate estás pagando?
- ¿El peso incluye piedras o broches?
- ¿Cómo y cuándo pagas?
- ¿Puedo pensarlo hasta mañana?

Un comprador serio responde sin molestarse. Si esquiva las preguntas, quizá no quiere que entiendas la operación.
`,
    '2026-05-20',
  ),
  post(
    'como-seguimos-el-precio-en-el-toque-de-oro',
    'Cómo seguimos el precio en El Toque de Oro',
    'Transparencia sobre nuestra referencia: qué datos usamos y qué no prometemos.',
    ['sitio', 'precio'],
    [5, 6],
    `
En El Toque de Oro publicamos una referencia del precio informal del oro en Cuba. No es un precio oficial ni una cotización de bolsa. Es una orientación construida con datos del mercado local y del precio internacional, revisada por el equipo.

Actualizamos la tabla cuando hay cambios relevantes. No publicamos un número nuevo cada hora solo para parecer activos. Preferimos una referencia estable y explicable antes que una cifra que cambia sin motivo.

## Lo que puedes esperar

- Precios por quilate en USD y CUP.
- Historial para ver la evolución.
- Calculadora para estimar tu pieza.
- Avisos cuando hay cambios importantes.

Lo que no hacemos es garantizar precios de compra o venta. Cada operación tiene sus condiciones. Nuestra referencia es un punto de partida para que negocies con información, no una promesa.
`,
    '2026-05-16',
  ),
  post(
    'que-revisar-antes-de-comprar-una-cadena',
    'Qué revisar antes de comprar una cadena de oro',
    'Cierre, soldaduras, grosor y quilate. Una revisión rápida evita comprar una pieza que se rompa pronto.',
    ['compra', 'joyas'],
    [7, 8],
    `
Una cadena parece simple, pero tiene varios puntos críticos. El cierre es el primero. Debe abrir y cerrar con firmeza, sin holgura. Si el cierre es de un metal distinto, pregunta por qué y descuéntalo del precio si corresponde.

Revisa las soldaduras. Una cadena puede haber sido reparada varias veces y las soldaduras pueden ser más débiles. Pasa la cadena entre los dedos para sentir si hay asperezas o eslabones deformados. Mira también el grosor: una cadena muy fina no es para uso diario.

## Lista rápida

- Cierre firme y del mismo metal.
- Soldaduras limpias.
- Eslabones uniformes.
- Longitud adecuada.
- Quilate confirmado.

No compres solo por el brillo. Una cadena bien hecha se nota en los detalles y dura mucho más.
`,
    '2026-05-12',
  ),
  post(
    'el-oro-en-el-cine-y-la-ficcion',
    'El oro en el cine y la ficción: mitos que conviene olvidar',
    'Las películas exageran. Estas escenas no resisten una prueba de realidad y pueden confundirte al comprar.',
    ['curiosidades', 'mitos'],
    [9],
    `
En el cine, el oro se muerde, se funde con facilidad y siempre brilla. En la vida real, morderlo no prueba nada y puede dañar la pieza. Fundir oro requiere temperaturas altas y equipo adecuado, no un soplete de cocina.

Otro mito es que el oro es irrompible. Es un metal blando y se raya, se deforma y se rompe. Las piezas finas son especialmente frágiles. También se repite que el oro puro es el mejor para joyería, cuando en realidad es demasiado blando para uso diario.

## Mitos frecuentes

- "Si se hunde en agua, es oro": no es una prueba.
- "El oro no se raya": sí se raya.
- "Todo lo que brilla es oro": no.
- "El oro puro es mejor para anillos": no para uso diario.

La ficción es entretenida, pero no es una guía de compras. Para decidir, usa pruebas reales y información verificable.
`,
    '2026-05-08',
  ),
  post(
    'por-que-el-oro-tiene-color-diferente',
    'Por qué el oro tiene colores diferentes',
    'Amarillo, blanco, rojo y verde. Las aleaciones cambian el color y también algunas propiedades.',
    ['joyas', 'conceptos'],
    [10, 11],
    `
El oro puro es amarillo, pero en joyería se mezcla con otros metales para obtener diferentes colores y mejorar la resistencia. El oro blanco lleva paladio, plata o níquel. El oro rojo lleva cobre. El oro verde lleva plata en mayor proporción.

El color no indica por sí solo la pureza. Un oro de 18K puede ser amarillo, blanco o rojo según la aleación. Lo que cambia es la proporción de oro y los metales acompañantes. Por eso dos piezas del mismo quilate pueden verse muy distintas.

## Qué tener en cuenta

- El color no reemplaza la marca de quilate.
- Las aleaciones pueden causar alergias.
- El oro blanco suele llevar rodio.
- El mantenimiento varía según el color.

Si tienes alergia a algún metal, pregunta por la composición exacta. No todas las piezas de un mismo color usan las mismas aleaciones.
`,
    '2026-05-04',
  ),
  post(
    'el-oro-y-la-inflacion-en-cuba',
    'El oro y la inflación en Cuba',
    'Cuando los precios suben, el oro se vuelve refugio. Pero no es una protección perfecta ni inmediata.',
    ['contexto', 'ahorro'],
    [12],
    `
En economías con inflación alta, muchas personas buscan bienes que conserven valor. El oro es uno de ellos, junto con las divisas y los inmuebles. La idea es simple: si el dinero pierde poder de compra, el oro debería mantener el suyo.

En Cuba, esa lógica funciona a medias. El oro conserva valor a largo plazo, pero su precio local depende de la demanda, la oferta y la liquidez. En una crisis, puede ser difícil vender rápido sin aceptar un descuento. También puede haber diferencias entre el precio de referencia y lo que realmente te pagan.

## Lo que conviene recordar

- El oro no genera ingresos.
- Su precio puede quedarse estancado.
- La liquidez no está garantizada.
- Diversificar reduce el riesgo.

El oro puede ser parte de una estrategia de ahorro, pero no la única. La inflación afecta a todos los activos de manera distinta. La prudencia sigue siendo la mejor aliada.
`,
    '2026-04-30',
  ),
  post(
    'como-detectar-una-balanza-manipulada',
    'Cómo detectar una balanza manipulada',
    'Una balanza puede marcar de más o de menos sin que se note. Estas comprobaciones te protegen.',
    ['peso', 'seguridad'],
    [1],
    `
La manipulación de balanzas es una forma silenciosa de perder dinero. Algunas balanzas tienen un ajuste de calibración mal puesto. Otras pueden tener un imán o una base inclinada. El resultado es una lectura constante pero incorrecta.

Antes de confiar en una balanza, pésate a ti mismo en otra balanza y compara. O lleva un objeto de peso conocido, como una pesa de calibración. Si la diferencia es grande, no la uses. También observa si la balanza está sobre una superficie firme y nivelada.

## Señales de alerta

- La lectura cambia sin tocar nada.
- La balanza no vuelve a cero.
- El vendedor no deja que la uses.
- Cambia de balanza a mitad de la operación.
- La superficie está inclinada o vibrando.

En una operación importante, lleva tu propia balanza. No es desconfianza personal; es una práctica profesional.
`,
    '2026-04-26',
  ),
  post(
    'que-hacer-si-compraste-oro-falso',
    'Qué hacer si compraste oro falso',
    'El primer paso es no empeorar la situación. Estos son los pasos útiles para reclamar o reducir la pérdida.',
    ['seguridad', 'compra'],
    [2, 3],
    `
Si descubres que compraste oro falso, reúne toda la información posible: la conversación, el contacto, las fotos, el lugar y la hora. No borres nada. Si pagaste por transferencia, guarda el comprobante. Si fue en efectivo, anota los detalles mientras estén frescos.

Después, busca una segunda opinión profesional. Una prueba de ácido o de rayos X confirma el problema. Con esa evidencia, puedes intentar contactar al vendedor y pedir una solución. Si no responde, evalúa si vale la pena denunciar.

## Pasos inmediatos

- No dañes más la pieza.
- Documenta todo.
- Confirma con un profesional.
- Contacta al vendedor por escrito.
- Evalúa una denuncia.

Aprender de la experiencia también importa. Revisa qué señal pasaste por alto y cómo evitarlo la próxima vez. La pérdida duele, pero la lección puede protegerte en el futuro.
`,
    '2026-04-22',
  ),
  post(
    'el-mercado-de-segunda-mano-y-el-oro',
    'El mercado de segunda mano y el oro',
    'Comprar joyas usadas puede ser una buena opción si sabes qué revisar. Estas son las ventajas y los riesgos.',
    ['compra', 'mercado'],
    [4, 5],
    `
Las joyas de segunda mano suelen tener mejor precio que las nuevas. Ya pagaron el costo de fabricación y el margen de tienda. Para quien busca oro por su valor material, puede ser una vía interesante.

El riesgo es el estado. Una pieza usada puede tener desgaste, reparaciones o piedras flojas. Revisa con cuidado y pregunta por su historia. Si es posible, pide una prueba de quilate y pesa la pieza.

## Ventajas y desventajas

- Ventaja: precio más bajo.
- Ventaja: diseños que ya no se fabrican.
- Riesgo: desgaste oculto.
- Riesgo: falta de garantía.
- Riesgo: procedencia desconocida.

Comprar usado no es sinónimo de mala calidad. Muchas piezas están en excelente estado. La clave es revisar y no pagar antes de confirmar.
`,
    '2026-04-18',
  ),
  post(
    'como-vender-una-pieza-con-piedras',
    'Cómo vender una pieza con piedras',
    'El oro y las gemas se valoran por separado. Estas preguntas te ayudan a no regalar el valor de las piedras.',
    ['vender', 'joyas'],
    [6],
    `
Si vendes una pieza con piedras, no aceptes un precio global sin desglose. Pregunta cuánto corresponde al oro y cuánto a las gemas. Algunos compradores ignoran las piedras decorativas, pero otras tienen valor real.

Para saberlo, pide una tasación. Un joyero puede identificar el tipo de piedra y su calidad aproximada. No todas las piedras transparentes son diamantes, y no todos los diamantes tienen el mismo valor. El corte, el color y la pureza importan.

## Datos que ayudan

- Tipo de piedra.
- Tamaño o kilates.
- Certificado si existe.
- Estado de la montura.
- Si se pueden retirar sin daño.

Si la piedra tiene valor, quizá convenga venderla por separado o en una joyería especializada. Si es decorativa, el precio se parecerá más al del oro. En ambos casos, la transparencia es clave.
`,
    '2026-04-14',
  ),
  post(
    'oro-para-invertir-o-para-usar',
    'Oro para invertir o para usar: dos decisiones distintas',
    'No es lo mismo comprar una joya que comprar metal. Aclarar el objetivo evita compras equivocadas.',
    ['inversión', 'compra'],
    [7, 8],
    `
Si compras oro para usarlo, el diseño, la comodidad y el estado importan tanto como el quilate. Si compras para invertir, buscas la mayor pureza y liquidez posible, con la menor prima sobre el precio del metal. Son objetivos distintos y a veces incompatibles.

Una joya puede ser una mala inversión si pagas mucho por la marca o el diseño y luego intentas venderla por peso. Un lingote puede ser una mala compra para usar porque no se puede llevar puesto. Define primero para qué quieres el oro.

## Preguntas antes de comprar

- ¿Lo voy a usar o guardar?
- ¿Necesito venderlo rápido en el futuro?
- ¿Pago una prima alta por diseño?
- ¿El quilate es adecuado para mi objetivo?

No hay una respuesta única. Lo importante es que la compra tenga sentido para ti y no solo para quien te la vende.
`,
    '2026-04-10',
  ),
  post(
    'el-oro-en-la-vida-cotidiana-cubana',
    'El oro en la vida cotidiana cubana',
    'Más allá del precio, el oro acompaña celebraciones, herencias y emergencias. Su papel social explica parte del mercado.',
    ['cultura', 'mercado'],
    [9, 10],
    `
En Cuba, el oro aparece en bautizos, bodas, cumpleaños y despedidas. Se regala, se hereda y se guarda como respaldo. Esa dimensión social explica por qué muchas personas prefieren conservar una pieza antes que venderla, incluso cuando el precio es bueno.

También explica por qué el mercado es tan personal. Las operaciones no siempre ocurren en una tienda; suceden entre conocidos, en casa o por recomendación. La confianza pesa tanto como el precio.

## Un mercado con memoria

- Las piezas cambian de manos con historias.
- La recomendación vale más que la publicidad.
- La urgencia económica empuja muchas ventas.
- La familia influye en las decisiones.

Entender ese contexto ayuda a negociar con respeto. No estás comprando solo metal; a veces estás comprando una parte de la historia de alguien. La empatía no tiene que bajar el precio, pero mejora la conversación.
`,
    '2026-04-06',
  ),
  post(
    'como-proteger-tus-joyas-del-robo',
    'Cómo proteger tus joyas del robo',
    'La prevención empieza por la discreción. Estas medidas reducen el riesgo sin convertir tu casa en una fortaleza.',
    ['seguridad', 'cuidados'],
    [11],
    `
El primer paso para proteger tus joyas es no mostrar demasiado. Publicar fotos con detalles, contar cuántas piezas tienes o presumir de una compra reciente puede atraer atención innecesaria. La discreción es la mejor seguridad.

En casa, guarda las piezas en lugares distintos y poco predecibles. No todas en el mismo joyero ni en la mesita de noche. Si tienes una caja fuerte, fíjala a un mueble o a la pared. Y no le cuentes la combinación a muchas personas.

## Medidas prácticas

- No publiques fotos de piezas valiosas.
- Guarda por separado.
- Revisa puertas y ventanas.
- Ten una lista de piezas y fotos.
- Considera un seguro si el valor es alto.

Si ocurre un robo, no enfrentes al ladrón. Prioriza tu seguridad y llama a las autoridades. Las joyas se pueden reemplazar; las personas no.
`,
    '2026-04-02',
  ),
  post(
    'preguntas-frecuentes-sobre-el-precio-del-oro',
    'Preguntas frecuentes sobre el precio del oro',
    'Respondemos las dudas que más llegan: por qué cambia, cómo se calcula y qué significa cada cifra.',
    ['precio', 'preguntas'],
    [12, 1],
    `
Una de las dudas más comunes es por qué el precio de la tabla no coincide con lo que ofrece un comprador. La tabla es una referencia; el comprador aplica su margen y sus costos. Otra duda frecuente es por qué el precio en CUP cambia aunque el precio en USD se mantenga: la tasa del dólar influye.

También preguntan si el precio es oficial. No lo es. Es una referencia del mercado informal cubano, construida con datos locales e internacionales. No representa una cotización de bolsa ni una obligación de compra.

## Dudas habituales

- ¿El precio incluye impuestos? No aplica.
- ¿Puedo vender a ese precio exacto? No necesariamente.
- ¿Por qué varía por quilate? Por la pureza.
- ¿Cada cuánto se actualiza? Cuando hay cambios relevantes.

Si tienes otra duda, escríbenos. Preferimos explicar antes que dejar un número sin contexto.
`,
    '2026-03-29',
  ),
  post(
    'como-empezar-a-coleccionar-joyas-de-oro',
    'Cómo empezar a coleccionar joyas de oro',
    'Coleccionar no es acumular. Estas ideas te ayudan a elegir piezas con criterio y a cuidarlas.',
    ['coleccionismo', 'joyas'],
    [2, 3],
    `
Coleccionar joyas de oro puede empezar con una sola pieza. Lo importante es definir un criterio: una época, un estilo, un tipo de piedra o una técnica. Sin criterio, la colección se convierte en un montón de piezas sin relación.

Compra lo que te guste, pero también lo que puedas conservar. Una pieza rara puede ser una mala compra si no tienes dónde guardarla o si no puedes mantenerla. La colección debe crecer con paciencia.

## Buenos puntos de partida

- Una época concreta.
- Un tipo de cierre o técnica.
- Piezas de una región.
- Joyas con historia documentada.

Investiga antes de comprar. Habla con coleccionistas, visita talleres y lee sobre el tema. La información es parte de la colección.
`,
    '2026-03-25',
  ),
  post(
    'el-oro-y-la-moda-que-vuelve',
    'El oro y la moda que vuelve',
    'Las joyas grandes, los aros gruesos y las cadenas regresan cada cierto tiempo. Cómo aprovechar la tendencia sin comprar por impulso.',
    ['estilo', 'joyas'],
    [4, 5],
    `
La moda cambia, pero el oro se queda. Las piezas que hoy parecen antiguas pueden volver a estar de moda en unos años. Por eso conviene elegir joyas que te gusten de verdad, no solo porque están en tendencia.

Si quieres seguir la moda sin gastar de más, empieza por piezas pequeñas o por lo que ya tienes. Una cadena fina puede verse moderna con el styling correcto. Un anillo heredado puede ser la pieza central de un look actual.

## Comprar con perspectiva

- ¿Me gusta la pieza o solo la tendencia?
- ¿La usaré en dos años?
- ¿Combina con lo que ya tengo?
- ¿El precio refleja el metal o la marca?

La moda es una guía, no una obligación. La mejor colección es la que usas y disfrutas, no la que sigue cada temporada.
`,
    '2026-03-21',
  ),
  post(
    'el-oro-y-la-familia-tradiciones-que-se-heredan',
    'El oro y la familia: tradiciones que se heredan',
    'Hay piezas que pasan de generación en generación. Conservarlas es también conservar una historia.',
    ['familia', 'herencias'],
    [6],
    `
En muchas familias cubanas, una cadena, un anillo o un par de aros se hereda con una historia. La pieza puede no ser la más valiosa, pero es la que se usa en las ocasiones importantes. Esa continuidad tiene un valor que no aparece en ninguna tabla.

Si tienes una pieza así, cuídala y documenta lo que sabes. Pregunta a los mayores por su origen y anota los detalles. Con el tiempo, esa información será tan valiosa como el metal.

## Cómo conservar la tradición

- Haz una foto de la pieza y de quien la usa.
- Escribe su historia.
- Guárdala con cuidado.
- Compártela con la siguiente generación.

No todas las tradiciones necesitan una pieza de oro, pero las que la tienen encuentran en ella un símbolo. Conservarla es una forma de mantener el hilo familiar.
`,
    '2026-03-17',
  ),
  post(
    'como-evaluar-una-oferta-de-compra-de-oro',
    'Cómo evaluar una oferta de compra de oro',
    'Te ofrecen un precio. ¿Es bueno? Estas comparaciones te ayudan a saberlo sin ser experto.',
    ['vender', 'precio'],
    [7, 8],
    `
Para evaluar una oferta, necesitas tres datos: el precio de referencia del día, el peso de tu pieza y el quilate real. Con eso puedes calcular el valor del metal. La oferta puede estar por debajo, pero debes saber cuánto.

Después, compara con otras ofertas. No para elegir la más alta sin pensar, sino para entender el rango. Si todas están cerca, el mercado es coherente. Si una es muy superior, pregunta por qué. Puede ser una oportunidad o una trampa.

## Cómo leer la oferta

- Calcula el valor de referencia.
- Resta el margen esperado.
- Compara al menos tres ofertas.
- Revisa las condiciones de pago.

No aceptes una cifra sin entenderla. La transparencia es parte del precio justo.
`,
    '2026-03-13',
  ),
  post(
    'que-hacer-con-una-pieza-que-no-se-vende',
    'Qué hacer con una pieza que no se vende',
    'A veces el mercado no responde. Antes de bajar el precio, revisa estas opciones.',
    ['vender', 'mercado'],
    [9],
    `
Si publicaste una pieza y no se vendió, no asumas que el precio es el único problema. Puede ser la foto, la descripción, la zona o el momento. Revisa el anuncio y pregúntate qué falta.

A veces la pieza no tiene demanda en ese formato. Una joya muy específica puede tardar más. Si necesitas vender rápido, quizá convenga aceptar un precio menor o vender como metal. Si no tienes prisa, espera.

## Antes de bajar el precio

- Mejora las fotos.
- Reescribe la descripción.
- Cambia la zona o el horario.
- Pide opinión a alguien de confianza.
- Revisa si el precio está fuera de mercado.

No regales la pieza por impaciencia. Si el precio es justo, el comprador correcto aparecerá. Si no, ajusta con criterio.
`,
    '2026-03-09',
  ),
  post(
    'lo-que-aprendimos-del-mercado-en-cada-crisis',
    'Lo que aprendimos del mercado en cada crisis',
    'Las crisis mueven el oro, pero no siempre como se espera. Algunas lecciones se repiten.',
    ['contexto', 'mercado'],
    [10, 11],
    `
En cada crisis, la demanda de oro aumenta. La gente busca proteger su dinero y recurre a un bien que considera seguro. Pero el efecto no es inmediato ni uniforme. En algunos momentos, el precio sube rápido; en otros, la falta de liquidez frena las operaciones.

Una lección recurrente es que el mercado local tiene sus propios tiempos. No reacciona igual que el internacional. Otra es que la confianza importa: en tiempos difíciles, la gente prefiere vender a alguien conocido o a un comprador con reputación.

## Lecciones que se repiten

- La demanda sube, pero la liquidez puede bajar.
- El precio de referencia no siempre se consigue.
- La reputación vale más que nunca.
- La prudencia evita decisiones impulsivas.

No hay una fórmula para predecir crisis. Pero entender cómo se comporta el mercado ayuda a tomar decisiones menos emocionales.
`,
    '2026-03-05',
  ),
  post(
    'como-hablar-de-oro-sin-jerga',
    'Cómo hablar de oro sin jerga',
    'Quilate, ley, aleación, fundición. Si no entiendes un término, pregunta. Nadie nace sabiendo.',
    ['conceptos', 'consejos'],
    [12],
    `
El mundo del oro está lleno de términos que se usan sin explicar. Quilate, ley, aleación, fundición, baño, laminado. Si no los entiendes, puedes aceptar condiciones que no te convienen. Preguntar no es ignorancia; es prudencia.

Cuando alguien use un término que no conoces, pide que lo explique con un ejemplo. "¿Qué significa que esta pieza es de 14 quilates?" "¿Qué diferencia hay entre bañado y laminado?" Las respuestas te darán poder de negociación.

## Términos básicos

- Quilate: pureza del oro.
- Ley: proporción de oro en la aleación.
- Aleación: mezcla de oro con otros metales.
- Fundición: proceso de derretir el metal.

Aprender el vocabulario te ayuda a hablar de igual a igual. Y si alguien se molesta porque preguntas, quizá no quiere que entiendas.
`,
    '2026-03-01',
  ),
  post(
    'el-mercado-del-oro-en-provincias',
    'El mercado del oro en provincias',
    'Fuera de La Habana, el mercado tiene otras reglas. Menos volumen, más confianza y precios que pueden variar.',
    ['provincias', 'mercado'],
    [1, 2],
    `
En La Habana hay más compradores y más competencia. En provincias, el volumen es menor y las operaciones suelen ocurrir entre conocidos. Eso puede significar mejores precios para el vendedor o menos opciones para comparar.

La confianza pesa más. Un comprador de la zona puede tener reputación y clientela fija. También puede haber menos acceso a pruebas profesionales, así que conviene prepararse mejor antes de vender.

## Qué tener en cuenta

- Compara con la referencia nacional.
- Pregunta por compradores de otras provincias.
- Verifica el peso y el quilate.
- No aceptes prisa por falta de opciones.

La distancia no debe ser una excusa para vender mal. Con información y paciencia, también se encuentran buenas oportunidades fuera de la capital.
`,
    '2026-02-25',
  ),
  post(
    'como-vender-oro-sin-regalar-tu-trabajo',
    'Cómo vender oro sin regalar tu trabajo',
    'Si la pieza tiene diseño o mano de obra, no la vendas solo por peso. Aprende a valorar lo que aporta.',
    ['vender', 'joyas'],
    [3, 4],
    `
No todas las piezas valen solo por el metal. Una joya bien diseñada, con trabajo artesanal o con piedras de calidad, puede tener un valor adicional. Si la vendes como chatarra, estás regalando ese valor.

Antes de aceptar un precio por peso, pregunta si el comprador valora el diseño. Si no, busca alguien que sí. Una pieza única puede interesar a un coleccionista o a alguien que busca algo especial.

## Cuándo no vender por peso

- La pieza tiene un diseño reconocido.
- Es una pieza antigua bien conservada.
- Tiene piedras de valor.
- Tiene trabajo artesanal visible.

El mercado de joyas usadas no siempre es fácil, pero existe. Date tiempo y no aceptes la primera oferta si sientes que la pieza vale más.
`,
    '2026-02-21',
  ),
  post(
    'el-oro-y-la-confianza-en-los-negocios',
    'El oro y la confianza en los negocios',
    'En un mercado informal, la reputación es el activo más valioso. Cómo construirla y protegerla.',
    ['mercado', 'confianza'],
    [5, 6],
    `
En el mercado del oro, la confianza se gana con hechos pequeños. Pagar a tiempo, cumplir lo acordado, explicar el precio y no aprovecharse de la urgencia de alguien. Los compradores con reputación reciben más ofertas y pueden operar con menos fricción.

La confianza también se pierde rápido. Una operación mal explicada o un pago tardío pueden arruinar años de trabajo. En un mercado donde todos se conocen, la fama viaja.

## Cómo construir confianza

- Sé transparente con el precio.
- Cumple los plazos.
- No presiones a quien duda.
- Resuelve los problemas con calma.
- Trata a todos con respeto.

No hace falta ser el más grande. Basta con ser el más confiable. En tiempos de incertidumbre, la confianza vale más que el oro.
`,
    '2026-02-17',
  ),
  post(
    'como-empezar-a-vender-oro-poco-a-poco',
    'Cómo empezar a vender oro poco a poco',
    'Vender no tiene que ser todo o nada. Empezar con una pieza pequeña reduce el riesgo y te enseña el proceso.',
    ['vender', 'consejos'],
    [7],
    `
Si nunca has vendido oro, empieza con una pieza pequeña que no tenga un valor sentimental alto. Así aprendes cómo se pesa, cómo se negocia y qué preguntas hacer. El riesgo es menor y la experiencia te sirve para operaciones mayores.

Antes de vender, investiga el precio y prepara la pieza. Haz fotos, confirma el quilate si puedes y define un mínimo. No necesitas saberlo todo; necesitas no improvisar.

## Primeros pasos

- Elige una pieza de bajo valor.
- Infórmate sobre el precio.
- Compara dos o tres ofertas.
- Guarda la constancia.
- Evalúa cómo te sentiste.

Con cada venta aprenderás algo nuevo. La experiencia se acumula y te da más seguridad para el futuro.
`,
    '2026-02-13',
  ),
  post(
    'que-es-el-oro-de-24-quilates',
    'Qué es el oro de 24 quilates y por qué no se usa en joyería',
    'El oro puro es brillante y valioso, pero demasiado blando para el uso diario. Te explicamos por qué.',
    ['quilates', 'conceptos'],
    [8, 9],
    `
El oro de 24 quilates es oro puro, con una pureza de 99.9%. Es el más valioso por gramo y el que se usa como referencia en los mercados internacionales. Pero en joyería casi no se usa porque es muy blando: se raya, se deforma y no sujeta bien las piedras.

Para hacer joyas duraderas, el oro se mezcla con otros metales. Esa mezcla es la aleación. El resultado es el oro de 18K, 14K o 10K, que conserva el color y mejora la resistencia.

## Dónde sí se usa

- Lingotes y monedas de inversión.
- Piezas de colección que no se usan a diario.
- Referencia de precio del metal puro.

Si ves una joya de 24K, pregúntate si es para usar o para guardar. Para uso diario, un quilate menor suele ser más práctico.
`,
    '2026-02-09',
  ),
  post(
    'el-oro-y-el-dolar-en-el-mercado-cubano',
    'El oro y el dólar en el mercado cubano',
    'Ambos son refugios, pero no compiten igual. Cómo se relacionan y qué mirar antes de cambiar uno por otro.',
    ['contexto', 'mercado'],
    [10],
    `
En Cuba, el dólar y el oro cumplen funciones parecidas: guardar valor y facilitar intercambios. Pero no son intercambiables. El dólar es líquido y se usa para comprar bienes; el oro es más estable a largo plazo, pero menos práctico para el día a día.

Si tienes dólares y quieres oro, o al revés, compara el precio de ambos mercados. A veces conviene más una operación directa; otras, pasar por moneda nacional. Depende de las tasas y de la urgencia.

## Antes de cambiar

- Revisa la tasa informal del dólar.
- Compara el precio del oro por gramo.
- Calcula el costo de la operación.
- Piensa en la liquidez que necesitas.

No hay una respuesta única. La mezcla adecuada depende de tus objetivos y de tu tolerancia al riesgo.
`,
    '2026-02-05',
  ),
  post(
    'como-cuidar-una-cadena-de-oro-para-que-dure',
    'Cómo cuidar una cadena de oro para que dure',
    'El uso diario desgasta. Estos hábitos simples alargan la vida de tu cadena y evitan roturas.',
    ['cuidados', 'joyas'],
    [11, 12],
    `
Una cadena de oro puede durar décadas si se cuida. El primer paso es no dormir con ella ni hacer deporte. Los tirones y el sudor aceleran el desgaste. El segundo es revisar el cierre con frecuencia y limpiarla con jabón neutro.

Guárdala separada de otras piezas para evitar enredos y rayones. Si la cadena es fina, no la cuelgues de un clavo; el peso puede deformarla. Usa un joyero o una bolsa individual.

## Hábitos que ayudan

- Quítala antes de dormir.
- Revísala una vez al mes.
- Límpiala con suavidad.
- No la fuerces si se enreda.
- Repara los eslabones flojos a tiempo.

El cuidado no es obsesivo. Son pequeños gestos que marcan la diferencia entre una pieza que dura y una que se rompe al año.
`,
    '2026-02-01',
  ),
  post(
    'como-vender-oro-en-tiempos-de-necesidad',
    'Cómo vender oro en tiempos de necesidad',
    'La urgencia puede llevarte a aceptar malas condiciones. Estas pautas te ayudan a decidir con la cabeza fría.',
    ['vender', 'decisiones'],
    [1, 2],
    `
Cuando la venta es por necesidad, la presión emocional es alta. Es fácil aceptar la primera oferta para resolver rápido. Pero incluso en una urgencia, hay margen para negociar y comparar.

Empieza por saber cuánto necesitas exactamente. Luego calcula cuánto oro tienes que vender para cubrirlo. No vendas más de lo necesario si puedes evitarlo. Si tienes varias piezas, elige las de menor valor sentimental.

## Para no arrepentirte

- Define la cantidad que necesitas.
- Compara al menos dos ofertas.
- No vendas piezas irremplazables si hay otra opción.
- Pide ayuda a alguien de confianza.

La urgencia no elimina el derecho a un trato justo. Respira, pregunta y decide. Mañana el mercado seguirá ahí.
`,
    '2026-01-28',
  ),
  post(
    'el-oro-y-los-recuerdos-que-no-se-venden',
    'El oro y los recuerdos que no se venden',
    'Algunas piezas tienen un valor que no aparece en la balanza. Reconocerlo también es parte de decidir bien.',
    ['familia', 'decisiones'],
    [3, 4],
    `
No todo el oro debería venderse. Hay piezas que guardan un recuerdo tan fuerte que su valor material se vuelve secundario. Una alianza, un regalo de alguien que ya no está, una joya que acompañó un momento importante.

Si estás pensando en vender una pieza así, date tiempo. No decidas en un día malo ni por presión de otros. Pregúntate qué perderías además del metal. A veces la respuesta aclara todo.

## Preguntas antes de vender

- ¿Qué historia tiene esta pieza?
- ¿La usaría si no necesitara el dinero?
- ¿Puedo resolver mi necesidad de otra forma?
- ¿Me arrepentiría en un año?

Vender no es malo. Pero no todas las piezas están hechas para el mercado. Algunas están hechas para quedarse.
`,
    '2026-01-24',
  ),
  post(
    'lo-que-viene-para-el-mercado-del-oro',
    'Lo que viene para el mercado del oro',
    'Sin bolas de cristal. Estas tendencias y señales ayudan a entender hacia dónde puede moverse el mercado.',
    ['contexto', 'mercado'],
    [5, 6],
    `
El mercado del oro no se puede predecir con exactitud. Pero hay señales que conviene seguir: la inflación, las tasas de interés, el precio del dólar y la demanda local. Ninguna por sí sola explica todo, pero juntas dan una idea.

En Cuba, además, influyen la disponibilidad de efectivo, las regulaciones y la confianza en el mercado informal. Un cambio en cualquiera de esos factores puede mover los precios más que una noticia internacional.

## Señales a seguir

- Precio internacional del oro.
- Tasa informal del dólar.
- Demanda de compradores y vendedores.
- Cambios en la oferta local.

No tomes decisiones basándote en un solo titular. Observa la tendencia y actúa con prudencia. El oro es un refugio, no una apuesta.
`,
    '2026-01-20',
  ),
  post(
    'como-empezar-en-el-mundo-del-oro-sin-miedo',
    'Cómo empezar en el mundo del oro sin miedo',
    'Comprar o vender oro por primera vez da respeto. Con estos pasos, el proceso se vuelve más claro.',
    ['consejos', 'compra'],
    [7, 8],
    `
El miedo a equivocarse es normal. El oro es caro y el mercado informal tiene fama de complicado. Pero con información básica, cualquier persona puede operar con más seguridad.

Empieza por aprender los términos: quilate, peso, ley. Luego practica con piezas pequeñas. Compara precios, haz preguntas y no tengas miedo de decir que no. La experiencia se construye paso a paso.

## Primeros pasos

- Aprende a pesar y a leer el quilate.
- Consulta el precio de referencia.
- Compara varias ofertas.
- Pide ayuda si algo no está claro.
- No inviertas más de lo que puedes perder.

Nadie nace sabiendo. La diferencia entre un buen negocio y uno malo suele ser la preparación.
`,
    '2026-01-16',
  ),
  post(
    'el-valor-de-una-pieza-antigua',
    'El valor de una pieza antigua',
    'Antigüedad no siempre significa valor. Estas características sí marcan la diferencia.',
    ['joyas', 'coleccionismo'],
    [9, 10],
    `
Una pieza antigua puede ser valiosa por su diseño, su técnica o su historia. Pero también puede ser una joya común de hace cincuenta años. La antigüedad por sí sola no garantiza nada.

Revisa la calidad de la fabricación, el estado de conservación y si conserva sus partes originales. Una pieza restaurada con piezas modernas puede valer menos para un coleccionista. La documentación y las marcas también ayudan.

## Qué mirar

- Época y estilo.
- Marcas y sellos.
- Estado original.
- Calidad de las piedras.
- Historia documentada.

Si crees que tienes una pieza valiosa, consulta a un especialista antes de venderla por peso. La diferencia puede ser grande.
`,
    '2026-01-12',
  ),
  post(
    'como-vender-una-joya-sin-perder-su-historia',
    'Cómo vender una joya sin perder su historia',
    'Si la pieza tiene valor sentimental, la venta puede ser más llevadera si documentas su historia.',
    ['vender', 'familia'],
    [11],
    `
Vender una joya con historia no tiene por qué borrar su memoria. Antes de desprenderte de ella, haz una foto, escribe lo que sabes y guarda una copia. Así conservas el recuerdo aunque la pieza cambie de manos.

También puedes hablar con el comprador sobre su historia. No siempre le importará, pero a veces sí. Una pieza con origen conocido puede tener más valor para alguien que aprecia esas cosas.

## Antes de vender

- Documenta la pieza.
- Habla con la familia.
- Decide qué parte de la historia quieres conservar.
- Elige un comprador que respete la pieza.

La memoria no está en el metal. Está en lo que sabes y en lo que compartes. Vender no borra eso.
`,
    '2026-01-08',
  ),
  post(
    'el-oro-y-la-joyeria-artesanal-en-cuba',
    'El oro y la joyería artesanal en Cuba',
    'Talleres pequeños mantienen técnicas que las fábricas perdieron. Su trabajo tiene un valor especial.',
    ['talleres', 'cultura'],
    [12, 1],
    `
En Cuba hay joyeros que trabajan en talleres pequeños, a veces en casa. Hacen reparaciones, encargos y piezas únicas. Su trabajo no siempre es reconocido, pero mantiene técnicas y oficios que se transmiten de generación en generación.

Comprar una pieza artesanal es distinto de comprar una producida en serie. Puede tener pequeñas irregularidades, pero también una identidad que no se encuentra en una tienda. El precio incluye el tiempo y la habilidad del joyero.

## Cómo valorar el trabajo

- Pregunta por el proceso.
- Revisa la calidad de los acabados.
- Conoce al joyero.
- Compara con piezas similares.

No todo lo artesanal es mejor, pero merece una mirada distinta. Detrás de una pieza hay una persona y un oficio.
`,
    '2026-01-04',
  ),
  post(
    'resumen-del-ano-en-el-mercado-del-oro',
    'Resumen del año en el mercado del oro',
    'Qué pasó, qué cambió y qué señales dejó el año para quienes compran o venden oro en Cuba.',
    ['contexto', 'precio'],
    [2, 3],
    `
El año dejó varias lecciones. El precio del oro se movió con la tasa del dólar y con la demanda local. Hubo momentos de calma y otros de mucha actividad. Los compradores con reputación siguieron recibiendo ofertas, mientras los improvisados desaparecieron.

También creció el uso de WhatsApp y de las redes para publicar piezas. Eso facilitó el contacto, pero aumentó la necesidad de verificar. La información circula más rápido, y con ella las oportunidades y los riesgos.

## Lo que conviene llevarse

- La transparencia sigue siendo clave.
- El peso y el quilate no se negocian.
- La liquidez depende del momento.
- La reputación vale más que una oferta alta.

El próximo año traerá nuevas condiciones. Lo importante es mantener el criterio y no tomar decisiones por miedo o prisa.
`,
    '2025-12-28',
  ),
];

export const englishPosts = ([
  post(
    'gold-price-cuba-what-changes',
    'What moves the gold price in Cuba',
    'A practical look at the local rate, the dollar and the demand that shape the informal gold market.',
    ['price', 'market'],
    [1],
    `
The gold price in Cuba is not a single official number. It is a reference built from the international price, the informal dollar rate and what buyers and sellers agree on any given day. That is why two quotes for the same piece can differ.

The dollar rate matters because most local deals are converted to CUP. When the rate moves, the price in CUP can change even if the gold price in USD stays the same. Demand also matters: a piece that is easy to sell in Havana may sit for weeks in another province.

## What to compare

- The price per gram for the real karat.
- Whether stones or non-gold parts are included.
- The dollar rate used for the conversion.
- The buyer's margin and payment terms.

Ask for the calculation in plain language. A serious buyer will explain it. If the number changes depending on who is asking, look for another option.
`,
    '2026-11-30',
  ),
  post(
    'selling-gold-havana-where-to-start',
    'Selling gold in Havana: where to start',
    'A simple checklist for your first sale, from weighing the piece to comparing offers in person.',
    ['selling', 'havana'],
    [2, 3],
    `
Before you sell, know what you have. Weigh the piece on a scale with 0.01 g resolution, identify the karat and separate any stones or non-gold parts. Then check the reference price for that karat. Without those three numbers, you are negotiating blind.

Compare at least three offers. A jeweller may pay less but close faster; a private buyer may pay more but take longer and require more caution. Neither is automatically better. Choose based on your need for speed and your tolerance for risk.

## Before you leave home

- Clean the piece and take clear photos.
- Write down the weight and karat.
- Set a minimum price.
- Tell someone where you are going.
- Meet in a safe, public place.

Do not show the piece on the street or accept pressure to close on the spot. The market will still be there tomorrow.
`,
    '2026-11-18',
  ),
  post(
    '18k-vs-14k-cuba',
    '18K or 14K: which sells better in Cuba',
    'Higher karat does not always mean an easier sale. Condition, design and local demand matter too.',
    ['karats', 'buying'],
    [4],
    `
18K gold is 75% pure; 14K is around 58%. Per gram, 18K is worth more. But in Cuba, many traditional pieces are 14K because it is more resistant to daily wear and easier to work with.

If you are selling, buyers look at real karat, weight and condition. A worn 18K chain can be worth less than a well-kept 14K piece. If you are buying to wear, 14K often needs less maintenance.

## Questions to ask

- Is the karat marked, and is the mark reliable?
- How much does the price change between 18K and 14K?
- Are there non-gold parts or plating?

Do not choose by the number alone. A piece that suits your use and survives daily wear is often the better buy.
`,
    '2026-11-06',
  ),
  post(
    'how-to-store-gold-safely',
    'How to store gold safely at home',
    'You do not need a movie-style vault. Separate, protect and keep quiet about where you keep it.',
    ['security', 'care'],
    [5, 6],
    `
The most common mistake is keeping every piece together in an obvious place. If someone gets in, they take everything at once. The second mistake is storing pieces loose, where they scratch each other.

Separate by use and value. Daily pieces can stay in a jewellery box; the rest can go in a discreet place. Use individual pouches or compartments. Keep gold away from cleaning products and damp bathrooms.

## Practical measures

- Do not post photos of valuable pieces.
- Tell very few people where you keep them.
- Keep an updated list without too many details.
- Check the hiding place from time to time.

A small safe can help, but discretion matters more than the lock. If the collection is valuable, consider whether it should all be in one house.
`,
    '2026-10-25',
  ),
  post(
    'gold-buying-checklist',
    'A gold buying checklist that actually works',
    'Weight, karat, condition and paperwork. Run through this list before you pay.',
    ['buying', 'checklist'],
    [7, 8],
    `
Start with the weight. Use a scale with at least 0.01 g resolution, on a firm surface. Then confirm the karat. A mark is a clue, not proof; ask for an acid or X-ray test if the amount justifies it.

Check the condition. Look at clasps, joints and areas of wear. Ask whether stones or non-gold parts are included in the price. If the seller refuses a professional check, that is a warning sign.

## The checklist

- Weight and karat confirmed.
- Non-gold parts identified.
- Stones valued separately if relevant.
- Condition and repairs reviewed.
- Price calculation explained.
- Payment method agreed.

A low price does not compensate for a legal or structural problem. Walk away if something feels off.
`,
    '2026-10-13',
  ),
  post(
    'understanding-carat-gold',
    'Understanding karats without the jargon',
    'What 24K, 18K and 14K actually mean, and why pure gold is not always the best choice for jewellery.',
    ['karats', 'basics'],
    [9],
    `
Karat, usually written with a k, measures the purity of gold. The scale is divided into 24 parts: 24K is 99.9% gold, 18K is 75%, and 14K is around 58%. The rest is made up of other metals that give the alloy strength and colour.

Pure gold is soft. It scratches, bends and does not hold stones well. That is why most jewellery uses 18K, 14K or 10K. Lower karats are harder and more durable, but contain less gold.

## Quick reference

- 24K: pure, investment-grade, too soft for daily wear.
- 18K: rich colour, good for special pieces.
- 14K: durable, common for everyday jewellery.
- 10K: harder, less gold, lower price.

Do not confuse karat, which measures gold purity, with carat, the unit used for gemstones. A one-carat diamond has nothing to do with an 18-karat gold ring.
`,
    '2026-10-01',
  ),
  post(
    'gold-scams-to-avoid',
    'Gold scams to avoid in the informal market',
    'Pressure, fake tests and last-minute changes. These are the patterns worth recognising.',
    ['security', 'market'],
    [10, 11],
    `
The most common scam is not a fake piece; it is pressure. Someone offers a great price but only if you decide right now. The urgency exists so you stop thinking. Another pattern is a sudden change of scale or a refusal to let you weigh the piece.

Be wary of prices far above or below the market. Ask for the calculation. If the seller cannot explain it, or gets angry when you ask, walk away. A legitimate deal survives questions.

## Warning signs

- Extreme urgency.
- Refusal to weigh or test.
- A different scale mid-deal.
- Requests for an advance payment.
- A meeting place that feels unsafe.

Trust your instincts. The best deal is the one that does not leave you with a problem.
`,
    '2026-09-19',
  ),
  post(
    'inherited-gold-what-to-do',
    'Inherited gold: what to do before selling',
    'Separate sentimental value from metal value, then decide with time and information.',
    ['inheritance', 'decisions'],
    [12, 1],
    `
Inherited gold carries stories. Before selling, separate what the piece means from what it weighs. A ring from a grandmother may have huge sentimental value and a small melt value. Neither number is the whole truth.

Make three piles: use, keep and sell. Put what you actually wear in the first, family history in the second, and the rest in the third. Revisit the sell pile a week later. If you still agree, proceed.

## Before you decide

- Document the piece with photos.
- Ask relatives about its origin.
- Get a professional valuation if needed.
- Do not sell irreplaceable pieces in a hurry.

Selling gold should not feel like a betrayal. Give yourself time to choose.
`,
    '2026-09-07',
  ),
]).map((item) => ({ ...item, lang: 'en' }));
