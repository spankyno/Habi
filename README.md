# Habi

Creador de sitios web de una sola página, sin código. Diseño, plantillas y textos
100 % originales. Interfaz en español, preparada para otros idiomas
(`lib/i18n/`).

**Estado: fase 1 de 5** — sistema de diseño y landing. Cada fase se detiene
para que el autor la pruebe antes de seguir.

## Plan por fases

1. **Sistema de diseño y landing** ✅ (esta entrega)
   Tokens (neutros cálidos + acento arcilla), claro/oscuro, Fraunces + Inter,
   landing con demo interactiva del editor, galería de plantillas, precios
   Free/Pro, FAQ, página «Acerca de» split-screen, privacidad, licencia,
   og-image 1200×630 y pie de página del autor.
2. **Editor con plantillas y vista responsive**
   Bloques (texto, imagen, botón, enlaces sociales, separador, contenedor,
   columnas, galería, vídeo), añadir con «+», arrastrar con dnd-kit, duplicar,
   borrar, estilos globales y por elemento, vista escritorio/tablet/móvil,
   autoguardado local, deshacer/rehacer. Sin posicionamiento libre.
   El contenido será un JSON versionado con esquema validado (zod).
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
3. Cuando exista el dominio definitivo, añade en Vercel la variable
   `NEXT_PUBLIC_SITE_URL` con la URL pública (sin barra final) y redespliega:
   canonical, Open Graph, robots y sitemap apuntarán a ella.

## Estructura

```
app/                  Rutas: /, /crear, /acerca-de, /privacidad, /licencia
components/           Cabecera, pie, tema, vista previa de plantilla
components/landing/   Demo del editor, galería de plantillas, precios
components/ui/        Componentes shadcn/ui con tokens de Habi
lib/config.ts         Precios, límites y enlaces (un solo sitio)
lib/templates.ts      Las 8 plantillas originales (4 Free + 4 Pro)
lib/i18n/             Textos de la interfaz (es; listo para más idiomas)
public/og-image.png   Imagen social 1200×630 (sustituible por la del autor)
tests/                Tests de planes, plantillas y pie de página
```

## Pendiente del autor

- Adjuntar `og-image.png` propia si quiere sustituir la generada (mismo
  nombre y tamaño, 1200×630).
- Adjuntar el archivo de privacidad (`.md`) y el de licencia (`.txt`):
  las páginas actuales llevan textos provisionales fieles a la fase 1.
- Decidir dominio definitivo para `NEXT_PUBLIC_SITE_URL` y, en la fase 3,
  los subdominios de sitios publicados.
- Fases 3-4 necesitarán cuentas gratuitas de Supabase y Stripe (modo de
  prueba primero); se explicarán los pasos al llegar a cada fase.

Autor: Aitor Sánchez Gutiérrez. © 2026 - Todos los derechos reservados.
