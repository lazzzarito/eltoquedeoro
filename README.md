# Precios del Oro

Herramienta interna y privada para generar imágenes y textos con los precios del
oro en el mercado informal cubano.

## ¿Qué hace?

- Formulario con precios (en USD) para los quilates **8, 9, 10, 12, 14, 18, 22 y 24**.
- Conversión automática **USD → CUP** con campo de tasa de cambio.
- Campo de **fecha** con la fecha de hoy cargada automáticamente y editable.
- Vista previa en tiempo real de la imagen (600×600 px). El botón **Descargar imagen**
  genera un PNG en alta resolución (2048×2048 px).
- **Texto auto-generado** para redes sociales con formato listo para copiar.
- Botón **Copiar** para pegar el texto directamente en Instagram, WhatsApp, etc.
- Botones de enlace rápido a **GitHub**, **web** e **Instagram** de El Toque de Oro.

## Estructura

```
├── index.html       # Página única (formulario + vista previa + texto)
├── css/styles.css   # Estilos (modo claro/oscuro, acento dorado)
├── js/app.js        # Lógica de precios, fecha, descarga y texto
└── toque.webp       # Logo de El Toque de Oro
```

## Despliegue

Sitio estático, listo para **Vercel** (repositorio en **GitHub**, mantener privado).

1. Crea un repo privado en GitHub y sube estos archivos.
2. Conecta el repo en Vercel (Framework Preset: *Other*, no requiere build).