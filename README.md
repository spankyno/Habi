# Habi

Creador de sitios web de una sola página, sin código. Diseño, plantillas y textos
100 % originales. Interfaz en español, preparada para otros idiomas
(`lib/i18n/`).

**Estado: fase 5 de 5 (solo rendimiento y SEO)** — tracker del autor, JSON-LD, sitemap con páginas publicadas y caché. Dominios, CAPTCHA y borrado de cuenta quedan fuera por decisión del autor.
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
2. **Editor con plantillas y vista responsive** ✅ (ruta `/editor`, en producción)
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
   Tamaño por presets (pequeño/normal/grande) en contenedor, imagen,
   galería, vídeo y columnas: sin pestaña «avanzado» ni píxeles, por
   sencillez. Los borradores de la fase 2 siguen siendo válidos.
3. **Cuentas, panel y publicación con límites Free** ✅ (esta entrega)
   Supabase Auth (Google y enlace mágico), esquema completo en
   `supabase/schema.sql` con RLS y límite de sitios en la base de datos,
   panel «Mis sitios» (miniaturas, estado, uso del plan, editar, duplicar,
   ver, eliminar), reclamación del borrador anónimo al registrarse,
   publicación en `/p/<slug>` con SEO, marca de agua decidida en el servidor
   y enlace de denuncia de abusos. Sin clave service_role. Sin configurar
   Supabase, la app sigue funcionando sin cuentas como en la fase 2.
   Configuración: ver «Fase 3: conectar Supabase (gratuito)» más abajo.
4. **Stripe y funciones Pro** ✅ (esta entrega)
   Checkout y portal de cliente por la API REST de Stripe (sin SDK),
   webhook con firma verificada que cambia el plan mediante un RPC con
   secreto propio (sin clave service_role), página `/pro`, bloques Pro
   (formulario con antispam y consentimiento RGPD, mapa OpenStreetMap,
   calendario, pago con Payment Link y embed de lista blanca), bandeja de
   envíos en «Mis sitios → Envíos» y cancelación sin borrar nada.
   Configuración: ver «Fase 4: conectar Stripe (modo de prueba)» más abajo.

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

## Fase 3: conectar Supabase (gratuito)

Sin estos pasos la web funciona igual que en la fase 2, sin cuentas.
Con ellos se activan registro, panel y publicación. Todo en planes gratuitos.

1. Crea una cuenta en [supabase.com](https://supabase.com) y un proyecto nuevo
   (plan Free; elige una región europea, p. ej. Frankfurt).
2. En el proyecto: **SQL Editor → New query**, pega todo el contenido de
   `supabase/schema.sql` y ejecútalo. Crea tablas, RLS, límites por plan y el
   bucket de imágenes `site-images`.
3. **Authentication → URL Configuration**: Site URL
   `https://habi-unera.vercel.app` y en Redirect URLs añade
   `https://habi-unera.vercel.app/auth/callback` y
   `http://localhost:3000/auth/callback`.
4. El **enlace mágico por correo** funciona ya (proveedor Email activado por
   defecto; el correo sale de Supabase, con límites del plan gratuito).
5. **Google (opcional)**: en Google Cloud Console crea credenciales OAuth
   (tipo «Aplicación web») con URI de redirección
   `https://<tu-proyecto>.supabase.co/auth/v1/callback`; pega Client ID y
   secreto en Supabase → Authentication → Providers → Google y actívalo.
   Sin este paso, el botón de Google avisa y el enlace mágico sigue valiendo.
6. En **Vercel → tu proyecto → Settings → Environment Variables** añade:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL del proyecto (Supabase → Settings → API)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = clave `anon` pública (misma pantalla)
   Son públicas por diseño; la seguridad la pone RLS. No añadas la clave
   `service_role`: Habi no la usa.
7. Redespliega en Vercel y prueba: entra con enlace mágico, reclama tu
   borrador en «Mis sitios» y publica. Tu página quedará en
   `https://habi-unera.vercel.app/p/<slug>`.

Notas del plan gratuito: el proyecto de Supabase se pausa tras ~1 semana sin
uso (se reactiva desde su panel) y el correo integrado tiene límite de envíos;
para producción seria se conectaría un SMTP propio en la fase 5.

### Evitar la pausa de Supabase (GitHub Action)

`.github/workflows/keep-supabase-alive.yml` hace una consulta REST real diaria
contra `published_versions` (lectura pública por RLS), con 3 reintentos, para
que el proyecto gratuito no se pause por inactividad. Solo necesita dos
secrets en el repositorio de GitHub (**Settings → Secrets and variables →
Actions**), con los mismos valores que en Vercel:

- `SUPABASE_URL` = `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY` = `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Tras añadirlas, lanza el workflow a mano una vez (**Actions → Keep Supabase
Alive → Run workflow**) y comprueba que termina en verde. Aviso: GitHub puede
desactivar los workflows programados de un repositorio público tras 60 días
sin actividad en el repo; si llega ese aviso, basta reactivarlo en Actions.

## Fase 4: conectar Stripe (modo de prueba)

Sin estos pasos, `/pro` avisa de que los pagos no están conectados y los
bloques Pro se pueden probar en el editor sin pagar.

1. Crea la cuenta en [stripe.com](https://stripe.com) y trabaja en
   **modo de prueba** (interruptor «Test mode» / «Modo de prueba»).
2. **Desarrolladores → Claves API**: copia la clave secreta de prueba
   (`sk_test_…`).
3. Genera un secreto propio largo y aleatorio (gestor de contraseñas,
   40+ caracteres). En Supabase → SQL Editor, tras reejecutar
   `supabase/schema.sql` completo, insértalo:
   `insert into private.app_secrets (name, value) values ('webhook_secret', 'TU_SECRETO') on conflict (name) do update set value = excluded.value;`
4. En **Vercel → Environment Variables** añade (solo servidor):
   - `STRIPE_SECRET_KEY` = la `sk_test_…`
   - `HABI_WEBHOOK_SECRET` = el secreto del paso 3
   - `STRIPE_WEBHOOK_SECRET` = el del paso 5 (vuelve aquí tras crearlo)
5. En Stripe → **Desarrolladores → Webhooks → Añadir endpoint**:
   URL `https://habi-unera.vercel.app/api/stripe/webhook`, eventos
   `checkout.session.completed`, `customer.subscription.updated` y
   `customer.subscription.deleted`. Copia el secreto de firma (`whsec_…`)
   a `STRIPE_WEBHOOK_SECRET` en Vercel.
6. En Stripe → **Configuración → Facturación → Portal de cliente**:
   actívalo y permite cancelar suscripciones.
7. Redespliega en Vercel y prueba en `/pro` con la tarjeta de prueba
   `4242 4242 4242 4242`, fecha futura y cualquier CVC. Tu cuenta debe
   pasar a Pro en segundos; cancela desde el portal y comprueba que al
   terminar el periodo vuelve a Free sin perder sitios.
8. Para cobrar de verdad: repetir con claves `sk_live_…`, webhook en modo
   real y datos fiscales/bancarios en Stripe. No mezclar modos.

## Seguridad (auditoría externa 23-12-2026, v0.5.1)

Auditoría con PostgreSQL local imitando Supabase. Corregido: política RLS
que comparaba `s.slug = slug` (siempre cierto; permitía reemplazar la
página de otra cuenta), límite de publicaciones con registro privado y
fecha del servidor, bloques/plantillas Pro validados en BD, render y
servidor, `submit_form` estricto con límite por IP (hash), redirección
segura tras login, cuota de 500 imágenes, dominios solo lectura, eventos
antiguos de Stripe sin reactivar Pro y pago pendiente sin dar Pro.
El tracker del autor solo carga en páginas públicas, no con sesión ni en
`/p/`. Al cancelar Pro, las páginas se renderizan como Free al instante.
Pendiente de decisión: CAPTCHA/límite en el borde, límites de correo y
URL de redirección en Supabase Auth, y CSP sin `'unsafe-inline'`
(requiere nonces y perdería páginas estáticas).

**Despliegue en este orden:** 1) ejecutar `supabase/schema.sql` completo;
2) comprobar direcciones secuestradas (consulta en el informe, 0 filas);
3) subir el código.

## Seguridad (revisión v0.3.4, antes de la fase 4)

Corregido en código y en `supabase/schema.sql` (reejecutarlo completo aplica
el endurecimiento; es seguro repetirlo):

- **Acceso directo por la API REST de Supabase cerrado**: publicar exige que
  el slug sea el del propio sitio y que el plan publicado sea el real del
  dueño (antes se podía secuestrar el slug de otro o publicar como Pro);
  el perfil solo puede crearse como Free; tamaño de contenido máximo 3 MB y
  slugs reservados también en base de datos; máximo 60 publicaciones/hora.
- **Imágenes**: bucket limitado a formatos de imagen y 2 MB, sin poder
  listar su contenido; en el editor, imágenes solo por https.
- **Cabeceras**: CSP ajustada a lo que Habi usa (vídeo solo YouTube sin
  cookies/Vimeo, conexión solo Supabase), COOP, anti-clickjacking, nosniff.
- **CSRF**: las mutaciones de la API exigen mismo origen.
- **Anti-spam SEO**: enlaces de usuario con `rel="ugc nofollow"`.
- El middleware de sesión ya no corre en landing ni páginas publicadas.

Pendiente de configurar en paneles (gratis, decisión del autor):

1. **Supabase → Authentication → Rate Limits**: bajar los límites de correo
   y registro a valores prudentes.
2. **CAPTCHA en registro** (Turnstile de Cloudflare, gratuito): Supabase
   Auth lo soporta; requiere clave de sitio y secreto. Recomendado antes de
   abrir Habi al público, junto con SMTP propio (fase 5).
3. **Retirada de abusos**: ante una denuncia, en Supabase → Table Editor →
   `published_versions` se borra la versión del slug denunciado (la URL deja
   de servir al instante) y, si procede, el sitio y la cuenta en
   Authentication → Users.

Riesgos aceptados por ahora: cuentas múltiples con correos desechables
(mitigación: CAPTCHA + límites), suplantación por slug parecido (denuncia y
retirada manual) y cuota gratuita de Supabase/Vercel ante un pico de abuso.

## Estructura

```
app/                  Rutas: /, /crear, /editor, /entrar, /mis-sitios,
                      /p/<slug>, /acerca-de, /privacidad, /licencia
app/api/sitios/       API de sitios: crear, guardar, duplicar, publicar
supabase/schema.sql   Esquema completo con RLS (ejecutar una vez)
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
- Fase 3: crear el proyecto gratuito de Supabase y definir sus dos
  variables en Vercel (guía arriba). Fase 4: cuenta de Stripe en modo de
  prueba; se explicarán los pasos al llegar.

Autor: Aitor Sánchez Gutiérrez. © 2026 - Todos los derechos reservados.
