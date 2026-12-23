# Habi

Creador de sitios web de una sola página, sin código. Diseño, plantillas y textos
100 % originales. Interfaz en español, preparada para otros idiomas
(`lib/i18n/`).

**Estado: fase 2 de 5** — editor con plantillas y vista responsive.
Desplegado en https://habi-unera.vercel.app/ (Vercel, cuenta gratuita).
Todas las cuentas usadas serán gratuitas de momento. Cada fase se detiene
para que el autor la pruebe antes de seguir.

> Más adelante: vídeo e imágenes en el diseño de la landing (al estilo de
> la presentación de Carrd, con material propio) y más plantillas y textos,
> a definir con el autor.

## Plan por fases

1. **Sistema de diseño y landing** ✅ (desplegada)
   Tokens (neutros cálidos + acento arcilla), claro/oscuro, Fraunces + Inter,
   landing con demo interactiva del editor, galería de plantillas, precios
   Free/Pro, FAQ, página «Acerca de» split-screen, privacidad, licencia,
   og-image 1200×630 y pie de página del autor.
2. **Editor con plantillas y vista responsive** ✅ (esta entrega, ruta `/editor`)
   Bloques (texto, imagen, botón, enlaces sociales, separador, contenedor,
   columnas, galería, vídeo), añadir con «+», arrastrar con dnd-kit (y flechas
   para teclado), duplicar, borrar, estilos globales (paleta, colores,
   tipografía, espaciado, ancho, fondo) y por elemento, vista
   escritorio/tablet/móvil y a pantalla completa, autoguardado local,
   deshacer/rehacer (Ctrl+Z / Ctrl+Y), exportar/importar JSON y panel
   contextual lateral (inferior en móvil). Sin posicionamiento libre.
   El contenido es un JSON versionado validado con zod (`lib/site-schema.ts`);
   el mismo esquema validará en el servidor en la fase 3. Las imágenes se
   reducen en el navegador y viven en el borrador local hasta la fase 3.
   «Publicar» explica que cuentas y publicación llegan en la fase 3.
3. **Cuentas, panel y publicación con límites Free**
   Supabase Auth (Google y enlace mágico), tablas con RLS, panel «Mis sitios»
   (miniaturas, estado, uso del plan), reclamación del borrador anónimo al
   registrarse, publicación con URL y marca de agua insertada al renderizar.
   Límites validados en el servidor.
4. **Stripe y funciones Pro**
   Checkout, portal de cliente y webhooks verificados. Plantillas completas,
   formularios (contacto/newsletter, antispam y consentimiento RGPD),
   widgets e incrustaciones en iframe con sandbox en dominio separado.
   Al cancelar Pro no se borra nada: se desactivan las funciones de pago.
5. **Dominios personalizados, rendimiento y seguridad**
   Dominio propio con SSL, subdominios, Lighthouse móvil ≥ 90 en páginas
   publicadas, revisión de seguridad, enlace de denuncia de abusos y
   borrado de cuenta.

## Decisiones de producto (revisables)

- **Pro: hasta 25 sitios** (`lib/config.ts`). Generoso para una persona o un
  estudio pequeño; evita el abuso de una cuenta como granja de sitios.
- **Precio Pro: 6 €/mes o 60 €/año** (5 €/mes equivalente, «2 meses gratis»).
  Se cambia en `lib/config.ts` y toda la web se actualiza.
- **Free: 3 sitios**, subdominio de Habi, 4 plantillas, elementos básicos y
  marca discreta «Hecho con Habi» insertada al renderizar.
- Las funciones Pro se ven con candado, se pueden probar en el editor y solo
  se pide mejorar el plan al publicar.

## Ejecutar en local

Requisitos: Node 22 (ver `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # tests
npm run typecheck
npm run lint
npm run build
```

## Desplegar en Vercel

1. Sube el proyecto a un repositorio de GitHub (incluye la carpeta oculta
   `.github/` con CI y Dependabot).
2. En Vercel: «Add New Project» → importa el repositorio. Framework: Next.js.
   Sin variables de entorno obligatorias en esta fase.
3. El dominio actual `https://habi-unera.vercel.app` ya es el valor por
   defecto en `lib/config.ts` (canonical, Open Graph, robots y sitemap).
   Si llega un dominio propio, añade en Vercel la variable
   `NEXT_PUBLIC_SITE_URL` con la URL pública (sin barra final) y redespliega.

## Estructura

```
app/                  Rutas: /, /crear, /editor, /acerca-de, /privacidad, /licencia
components/           Cabecera, pie, tema, vista previa de plantilla
components/landing/   Demo del editor, galería de plantillas, precios
components/editor/    Editor (lienzo, panel contextual, campos por bloque)
components/site-renderer.tsx  Pinta un sitio desde su JSON (editor y publicación)
components/ui/        Componentes shadcn/ui con tokens de Habi
lib/config.ts         Precios, límites y enlaces (un solo sitio)
lib/templates.ts      Las 8 plantillas originales (4 Free + 4 Pro)
lib/site-schema.ts    Esquema zod del contenido, paletas, fuentes, semillas
lib/editor-ops.ts     Operaciones puras: insertar, mover, duplicar, borrar
lib/i18n/             Textos de la interfaz (es; listo para más idiomas)
public/og-image.png   Imagen social 1200×630 (sustituible por la del autor)
tests/                Tests de planes, plantillas y pie de página
```

## Pendiente del autor

- Adjuntar `og-image.png` propia si quiere sustituir la generada (mismo
  nombre y tamaño, 1200×630).
- Adjuntar el archivo de privacidad (`.md`) y el de licencia (`.txt`):
  las páginas actuales llevan textos provisionales fieles a la fase 1.
- En la fase 3, decidir la forma de las URL publicadas: con cuenta gratuita
  de Vercel, ruta `/p/<slug>` en el dominio actual; los subdominios
  `<slug>.dominio` necesitan dominio propio con DNS comodín.
- Fases 3-4 necesitarán cuentas gratuitas de Supabase y Stripe (modo de
  prueba primero); se explicarán los pasos al llegar a cada fase.

Autor: Aitor Sánchez Gutiérrez. © 2026 - Todos los derechos reservados.
