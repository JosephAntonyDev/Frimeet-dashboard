# Frimeet Dashboard

Panel web de Frimeet para cuentas de negocio y administradores. Incluye autenticación por rol, un dashboard responsive para negocios y un centro administrativo con métricas, moderación y revisión de solicitudes.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS 4 mediante el plugin oficial de Vite
- React Router
- Recharts
- Lucide Icons
- Oxlint

## Arquitectura

El código está organizado por funcionalidades con separación inspirada en arquitectura hexagonal:

```text
src/
├── app/                 # composición, providers y rutas
├── modules/
│   ├── auth/            # dominio, aplicación, infraestructura y presentación
│   ├── business/        # dashboard y acceso a datos del negocio
│   └── admin/           # espacio administrativo
└── shared/              # API, configuración, layout, tipos y UI reutilizable
```

Los módulos dependen de contratos de dominio; las llamadas HTTP permanecen en `infrastructure` y los elementos reutilizables en `shared`.

## Configuración local

1. Copia `.env.example` como `.env.local`.
2. Configura la URL de la API:

```env
VITE_API_BASE_URL=http://3.212.166.108/api/v1
VITE_APP_NAME=Frimeet Dashboard
```

3. Instala y ejecuta:

```bash
pnpm install
pnpm dev
```

## Comandos

```bash
pnpm lint
pnpm build
pnpm preview
```

## Roles y navegación

- `negocio`: entra a `/negocio` y consulta su lugar verificado, métricas y contenido reciente.
- `admin`: entra a `/admin`, con resumen operativo, reportes de contenido, reclamaciones de lugares y solicitudes de ampliación para negocios.
- cualquier otro rol: el acceso al dashboard es rechazado desde el inicio de sesión.

La sesión se conserva en `sessionStorage`; al cerrar la pestaña se elimina. La autorización definitiva continúa validándose en la API.

## Datos del dashboard

Las cifras disponibles en la API —reseñas, favoritos, visitas, publicaciones y calificación— se muestran como datos reales. Las series históricas de rendimiento, horas pico y audiencia están marcadas como vista previa hasta que el backend exponga endpoints analíticos históricos.

## Despliegue

Define `VITE_API_BASE_URL` durante el build. Si el dashboard se publica con HTTPS, la API también debe estar disponible mediante HTTPS para evitar bloqueo de contenido mixto del navegador.

La aplicación usa rutas del lado del cliente; el hosting debe redirigir rutas desconocidas a `index.html`.
