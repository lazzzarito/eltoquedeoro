# Precios del Oro

Herramienta interna y privada para generar una imagen con la plantilla de precios del
oro en el mercado informal cubano.

## ¿Qué hace?

- Formulario con precios (en USD) para los quilates **8, 9, 10, 12, 14, 18, 22 y 24**.
- Campo de **fecha** con la fecha de hoy cargada automáticamente y editable.
- Vista previa en tiempo real de la imagen (600×600 px). El botón **Descargar imagen**
  genera un PNG en alta resolución (2048×2048 px).

## Estructura

```
├── index.html       # Página única (formulario + vista previa)
├── css/styles.css   # Estilos (modo claro, acento dorado)
└── js/app.js        # Lógica de precios, fecha y descarga
```

## Despliegue

Sitio estático, listo para **Vercel** (repositorio en **GitHub**, mantener privado).

1. Crea un repo privado en GitHub y sube estos archivos.
2. Conecta el repo en Vercel (Framework Preset: *Other*, no requiere build).