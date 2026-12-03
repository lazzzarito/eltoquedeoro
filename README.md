# Precios del Oro — El Toque de Oro

Generador de imágenes de precios + histórico público del oro en el mercado
informal cubano. El generador es un sitio estático (Vercel) y el histórico se
publica en **WordPress**, que actúa como backend sin coste adicional.

## ¿Qué incluye?

- Formulario con precios en USD para los quilates **8, 9, 10, 12, 14, 18, 22 y 24**.
- Conversión automática **USD → CUP** y fecha editable del cartel.
- Imagen 600×600 en vivo y descarga PNG en alta resolución (2048×2048).
- Texto para redes sociales con botón de copiado.
- **Gráfico histórico** al final de la página con:
  - Selector de quilate, moneda (USD/CUP), rango (diario, semanal, mensual, anual, todo).
  - Velas o línea, tema automático, claro u oscuro.
  - Comparación de quilates por precio o por variación porcentual.
  - Vista previa en vivo con los valores del formulario (borrador).
- **Publicar ahora** y **programar** por fecha y hora (America/Havana).
- Historial editable: cargar en el formulario, reprogramar o eliminar.
- Exportar/importar JSON y exportar CSV como copia de seguridad.
- Shortcode e iframe para **Elementor** en `eltoquedeoro.com`.

## Estructura

```
├── index.html                  # Generador + gráfico + modales
├── css/
│   ├── styles.css              # Estilos base del generador
│   ├── etdo-chart.css          # Componente de gráfico (compartido con WordPress)
│   └── etdo-panel.css          # Panel, historial y modales del generador
├── js/
│   ├── app.js                  # Formulario, imagen y texto
│   ├── etdo-chart.js           # Gráfico reutilizable (generador y plugin)
│   ├── publish.js              # Conexión, publicación, historial y copias
│   └── vendor/
│       └── lightweight-charts.standalone.production.js
├── wordpress/etdo-gold-chart/  # Plugin de WordPress
└── toque.webp
```

## 1. Instalar el plugin en WordPress

1. Genera el ZIP (o usa el incluido `wordpress/etdo-gold-chart.zip`):
   ```powershell
   Compress-Archive -Path wordpress\etdo-gold-chart -DestinationPath wordpress\etdo-gold-chart.zip -Force
   ```
2. En WordPress: **Plugins → Añadir nuevo → Subir plugin** y selecciona el ZIP.
3. Actívalo. Se crea la tabla `{prefijo}_etdo_prices` y una clave secreta.
4. Ve a **Ajustes → ETDO Gráfico**:
   - Copia la **clave de publicación**.
   - Revisa los **orígenes permitidos (CORS)**. Por defecto:
     `*.vercel.app`, `https://eltoquedeoro.com`, `https://www.eltoquedeoro.com`
     y `localhost`.
   - Ajusta quilate, moneda, rango, tipo, tema, alto y comparación por defecto.
5. Comprueba que la zona horaria de WordPress sea **America/Havana**
   (**Ajustes → Generales**). Las programaciones usan esa hora.

> La clave solo se guarda en el navegador del generador (`localStorage`). No se
> incluye en la imagen, el texto ni el HTML público.

## 2. Conectar el generador

1. Abre el generador y pulsa el icono **🔌 Conectar** (o **Configurar**).
2. Escribe la URL de WordPress sin barra final, por ejemplo
   `https://eltoquedeoro.com`, y pega la clave.
3. Pulsa **Probar** y luego **Guardar**.
4. Rellena los precios y el cambio USD→CUP. El gráfico muestra un borrador en
   vivo; **Publicar ahora** lo hace visible para todos.

Publicar ahora usa la hora actual del servidor. Programar guarda la fecha y
hora elegidas: el gráfico público solo muestra las publicaciones cuya hora ya
pasó, sin necesidad de cron ni de mantener el navegador abierto.

## 3. Insertar el gráfico en Elementor

### Shortcode (recomendado)

Usa el widget **Shortcode** de Elementor:

```
[etdo_grafico karat="18" currency="USD" range="M" type="candles" theme="auto" height="440"]
```

Opciones:

| Atributo   | Valores                                      | Defecto     |
|------------|----------------------------------------------|-------------|
| `karat`    | `8, 9, 10, 12, 14, 18, 22, 24`               | `18`        |
| `currency` | `USD`, `CUP`                                 | `USD`       |
| `range`    | `D`, `S`, `M`, `A`, `ALL`                    | `M`         |
| `type`     | `candles`, `line`                            | `candles`   |
| `theme`    | `auto`, `light`, `dark`                      | `auto`      |
| `height`   | `260`–`900`                                  | `440`       |
| `compare`  | lista de quilates, ej. `14,18,22,24`         | vacío       |
| `controls` | `true`, `false`                              | `true`      |
| `title`    | título opcional sobre el gráfico             | vacío       |
| `class`    | clase CSS adicional                          | vacío       |

Ejemplo con comparación visible:

```
[etdo_grafico karat="18" currency="USD" range="A" compare="14,18,22,24" height="500"]
```

### Iframe con autoajuste

```
[etdo_iframe karat="18" range="M" height="560"]
```

También puedes usar un widget **HTML** con la URL directa:

```html
<iframe
  src="https://eltoquedeoro.com/?etdo_embed=1&karat=18&currency=USD&range=M"
  style="width:100%;height:560px;border:0"
  loading="lazy"
  title="Histórico del precio del oro"></iframe>
```

La página de embed envía su altura al padre y el shortcode la ajusta
automáticamente. El gráfico usa el ancho real del contenedor (móvil, tablet y
PC), no solo el viewport.

## 4. API

Namespace: `/wp-json/etdo/v1`.

| Método | Ruta                    | Acceso     | Uso |
|--------|-------------------------|------------|-----|
| GET    | `/history`              | Público    | Histórico visible (`effective_at <= ahora`) |
| GET    | `/settings`             | Público    | Valores por defecto y hora del servidor |
| GET    | `/status`               | Clave      | Totales y comprobación de conexión |
| GET    | `/publications`         | Clave      | Lista completa (incluye programadas) |
| POST   | `/publications`         | Clave      | Crear publicación |
| PUT    | `/publications/{id}`    | Clave      | Editar/reprogramar |
| DELETE | `/publications/{id}`    | Clave      | Eliminar |
| POST   | `/import`               | Clave      | Importar lote JSON |
| GET    | `/export?format=json|csv` | Clave    | Copia de seguridad |

La clave se envía en la cabecera `X-ETDO-Key` (o `Authorization: Bearer …`).
Las lecturas públicas no necesitan clave; las escrituras sí.

Ejemplo de publicación:

```json
{
  "effective_at": "2026-12-02 16:30:00",
  "rate": 680,
  "prices": { "8": 22.5, "9": 25.1, "10": 28.4, "12": 33.9, "14": 39.5, "18": 51.2, "22": 62.8, "24": 68.4 },
  "note": "Actualización de la tarde"
}
```

`effective_at` se interpreta en la zona horaria de WordPress. Si se omite, se
usa la hora actual del servidor.

## 5. Copias de seguridad

- Desde el generador: **Publicaciones → Exportar JSON/CSV** e **Importar JSON**.
- Desde WordPress: **Ajustes → ETDO Gráfico → Copias de seguridad** (JSON o CSV).
- La importación puede **añadir** al histórico o **reemplazar** todo.

## 6. Despliegue del generador

Sitio estático, listo para **Vercel**:

1. Sube el repositorio a GitHub.
2. Conecta el repo en Vercel (Framework Preset: *Other*, sin build).
3. No requiere variables de entorno: la URL y la clave se configuran desde el
   navegador.

## 7. Problemas frecuentes

- **“No se pudo conectar”**: revisa que el plugin esté activo, la URL sea
  correcta y el dominio del generador esté en los orígenes permitidos.
- **“Clave incorrecta”**: regenera la clave en WordPress y vuelve a pegarla en
  el generador.
- **El gráfico público no muestra la última publicación**: confirma que la hora
  programada ya pasó y que la zona horaria de WordPress es `America/Havana`.
- **CORS bloqueado por el hosting**: añade el dominio exacto (incluye `https://`)
  en los orígenes permitidos. Como alternativa, usa el iframe, que no necesita
  CORS.
- **El shortcode no carga estilos**: el plugin detecta shortcodes en el
  contenido y en `_elementor_data`; si usas una plantilla global, añade el
  shortcode al contenido de la página o usa el iframe.
