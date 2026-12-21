# Entretelas L.F. — tienda online

## Archivos
- `index.html`: tienda pública con categorías, catálogo, detalle de producto y carrito.
- `admin.html`: panel privado para crear, editar, publicar/ocultar y eliminar productos.
- `admin.js`: lógica del panel y carga de fotos.
- `styles.css` / `script.js`: diseño y funcionamiento de la tienda.
- `supabase-config.js`: URL y clave pública de Supabase (se completan al conectar).
- `supabase-schema.sql`: tablas, categorías iniciales y políticas de seguridad.

## Configuración (todavía no está conectada)
1. Crear un proyecto en Supabase.
2. En SQL Editor ejecutar el contenido completo de `supabase-schema.sql`.
3. En Authentication > Users crear el usuario administrador con correo y contraseña.
4. Copiar el UUID del usuario creado y ejecutar en SQL Editor: `insert into public.admins(user_id) values('UUID-DEL-USUARIO');`.
5. En Project Settings > API copiar Project URL y la clave publicable (o anon legacy) y pegarlas en `supabase-config.js`. Nunca usar `service_role` ni `secret key` en archivos de la web.
6. El bucket `product-images` se crea con el SQL. Debe quedar público para lectura de imágenes; las escrituras quedan restringidas a usuarios incluidos en `public.admins`.
7. Publicar el sitio con GitHub Pages. El panel estará en `https://TU-USUARIO.github.io/entretelaslf/admin.html`.

## Uso del panel
Iniciar sesión en `/admin.html`, completar nombre, categoría, precio y descripción, elegir foto, variantes separadas por coma y estado publicado. Los productos publicados aparecerán en la categoría correspondiente de la tienda.

No compartir la contraseña ni pegar claves secretas en GitHub. La conexión de Supabase debe configurarse antes de que el panel pueda guardar productos.
