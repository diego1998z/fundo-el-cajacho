# Fundo El Cajacho

Landing page estática para la casa de campo Fundo El Cajacho, ubicada en San José del Monte, Mala, Cañete.

## Abrir localmente

El proyecto no necesita compilación. Puede abrirse `index.html` directamente o servirse con cualquier servidor HTTP estático.

## Configurar WhatsApp

En `script.js`, completar `SITE_CONFIG.whatsappNumber` con código de país, sin `+`, espacios ni guiones:

```js
const SITE_CONFIG = {
  whatsappNumber: "519XXXXXXXX",
  // ...
};
```

Mientras el campo esté vacío, los botones muestran un aviso y no redirigen a un número inventado.

## Imágenes

- Las fotografías del fundo, cocina, sala de juegos y anfitrión provienen del material entregado.
- Las dos imágenes de habitaciones son recursos visuales generados y están marcados en la interfaz como **referenciales**. Deben sustituirse por fotografías reales cuando estén disponibles.

## Animaciones

GSAP y ScrollTrigger se cargan desde CDN. Si el CDN no está disponible, el contenido permanece visible y navegable. El sitio también respeta `prefers-reduced-motion`.
