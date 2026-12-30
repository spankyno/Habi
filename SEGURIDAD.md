# Auditoría de seguridad de Habi (23-12-2026)

Alcance: revisión del código fuente y pruebas en un PostgreSQL local que imita
Supabase (roles y RLS). No se atacó producción ni se revisó la configuración
de Supabase, Vercel o Stripe.

## Corregido

| Gravedad | Problema | Corrección |
|---|---|---|
| Crítica | La política RLS comparaba `s.slug = s.slug` (siempre cierto): cualquier cuenta podía reemplazar la página publicada de otra y recibir sus formularios | Columna calificada y comprobación de que la dirección no sea de otro sitio |
| Media | Límite de 60 publicaciones/hora eludible (la app borra las versiones antiguas; `created_at` lo elegía el cliente) | Registro privado y fecha puesta por el servidor |
| Media | Bloques Pro publicables con plan Free llamando a Supabase directamente; plantillas Pro cambiando `plan` en el JSON | Validación en base de datos, al renderizar y en el servidor |
| Media | `submit_form` aceptaba cualquier JSON; podía romper la bandeja de envíos del dueño | Validación en la función y lectura defensiva |
| Media | Redirección abierta en `/entrar?next=` (p. ej. `/\dominio`) | `lib/safe-path.ts` |
| Baja | Subida de imágenes sin cuota | Máximo 500 por cuenta |
| Baja | Dominios creables como `verified=true` (tabla aún sin uso) | Sin inserción ni edición por el usuario |
| Baja | Límites de sitios y formularios eludibles con peticiones simultáneas (por lectura de código) | Bloqueos en la base de datos |
| Baja | Eventos antiguos de Stripe podían reactivar Pro; pago pendiente daba Pro | Cancelación definitiva y control de `payment_status` |
| Baja | Errores de Stripe enviados al navegador; API de formularios sin validar tipos ni tamaño; ID de vídeo sin validar | Corregido |

## Para desplegar (en este orden)

1. En Supabase → SQL Editor, ejecutar **completo** `supabase/schema.sql`.
   Sin este paso el fallo crítico sigue abierto.
2. Buscar direcciones ya secuestradas (debe devolver 0 filas):

       select slug, array_agg(distinct site_id) as sitios
       from public.published_versions
       group by slug having count(distinct site_id) > 1;

   Si hay filas, borrar las versiones del sitio que no sea el dueño legítimo.
3. Subir el código y dejar que Vercel despliegue.

## Pendiente (decisión tuya)

- El script externo `tracker.js` se carga en todas las páginas, con sesión
  incluida. Si ese Worker se ve comprometido, puede robar sesiones. Conviene
  no cargarlo en páginas de cuenta, editor y `/p/`.
- El antispam (campo trampa y tiempo) se salta con facilidad y 30 envíos por
  hora bastan para bloquear un formulario. Falta límite por IP (Vercel
  Firewall) o CAPTCHA (Turnstile).
- Al cancelar Pro, las páginas ya publicadas siguen sin marca y con
  formularios hasta que se republican.
- Revisar en Supabase Auth los límites de envío de correo y las URL de
  redirección permitidas.
- La CSP permite `'unsafe-inline'` en scripts.
