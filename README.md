# Celebremos.cloud: desarrollo local

Requisitos: Node.js 20.19+ y npm. No requiere PHP, Composer ni MySQL.

## Iniciar

```sh
npm ci
npm run dev
```

Abre http://localhost:5173/. Vite actualiza la pagina al guardar cambios.
El puerto 5173 es fijo para que el acceso de XAMPP siga funcionando.

## Variables locales

Copia `.env.example` a `.env.local` si no existe. Para desarrollo usa
`SITE_URL=http://localhost:5173` y deja vacias las claves que no tengas.
No uses los valores de ejemplo como credenciales reales.
Reinicia `npm run dev` cuando cambies variables de entorno.

Las rutas `/api/quote`, `/api/checkout` y `/api/webhook` se ejecutan en el
servidor local de Vite usando los mismos handlers de Vercel. La cotizacion
funciona sin claves. El envio de correos requiere Resend; los pagos requieren
credenciales de prueba de Stripe o Mercado Pago. El numero de WhatsApp y los
enlaces de demos tambien deben configurarse con datos reales para probarlos.

## XAMPP

En esta computadora, http://localhost/celebremos.cloud/ redirige al servidor
Vite. Apache debe tener una excepcion para `celebremos.cloud` si el archivo
`C:/xampp/htdocs/.htaccess` contiene reglas generales para otros proyectos.
El archivo `.htaccess` de este repositorio solo redirige el acceso por localhost.
El servidor Vite debe estar iniciado.

## Verificar

```sh
npm test
npm run build
```

La compilacion genera `dist/`. `npm run preview` permite revisar esa compilacion,
pero no ejecuta las funciones API. En produccion las funciones se alojan en Vercel
segun `vercel.json`.
