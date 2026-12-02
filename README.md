# ReservaYa 🍽️

Frontend de un sistema de reservas online para restaurantes (prototipo académico). Permite explorar el catálogo, filtrarlo, ver el detalle de cada local, consultar disponibilidad, crear una reserva y administrar el restaurante con sesión.

**Desarrollado por:** [Kevin Correal](https://github.com/KevinnC18) · [Leonardo Guzmán](https://github.com/leonardeco) · [Saleth Ibarra](https://github.com/Stim26)

> Esta carpeta es el **frontend**. El catálogo, la disponibilidad, las reservas y el panel del administrador salen de la API (`/api/v1`). En local el proxy de Angular las reenvía a `http://localhost:8000`; en Netlify, al backend en Render. `RESTAURANTES` en `src/app/data/` solo alimenta textos de demostración (login y reseñas), no el listado público.

---

## Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Angular | 21.2.x | SPA standalone + lazy loading (`loadComponent`) |
| TypeScript | 5.9.x | Lenguaje |
| Angular Router | 21.2.x | Rutas, `scrollPositionRestoration`, anclas y `withComponentInputBinding` |
| Angular HttpClient | 21.2.x | `provideHttpClient(withFetch())` + interceptor de sesión |
| Angular Forms | 21.2.x | `FormsModule` en búsqueda, detalle, reserva, login y perfil |
| Angular Animations | 21.2.x | Transición de rutas y barra de progreso |
| Angular Signals | — | Reserva en curso, sesión admin y estado de las vistas |
| Tailwind CSS | 4.3.x | Estilos (`@import "tailwindcss"` + `@theme` en `styles.css`) |
| `@tailwindcss/postcss` | 4.3.x | Plugin PostCSS (`.postcssrc.json`) |
| Vitest + jsdom | 4.x / 27.x | Tests unitarios (`@angular/build:unit-test`) |
| Netlify | — | Build SPA, proxy de `/api/*` y redirect a `index.html` (`netlify.toml`) |

Gestor de paquetes: **npm** (`packageManager`: `npm@10.9.7`). Nombre del proyecto Angular CLI: `ReservaYa`.

---

## Qué hace la aplicación

| Área | Comportamiento actual |
|---|---|
| Inicio (`/inicio`) | Hero visual, sección «¿Cómo funciona?», restaurantes `popular` cargados de la API y CTA al login admin |
| Búsqueda (`/busqueda`) | Lista el catálogo. Zona, categoría, precio y rating mínimo viajan en la query y se envían a `GET /restaurantes` |
| Detalle (`/detalle/:slug`) | Ficha por slug. Al elegir fecha y personas consulta franjas libres; si hay cupo, guarda la selección y va a reserva |
| Reserva | Resumen + formulario. Confirmar hace `POST` y el servidor devuelve código y mesa |
| Confirmación | Muestra lo que quedó en `ReservationService`. Sin código, vuelve a `/inicio` |
| Login (`/admin/login`) | `POST /auth/login`. La sesión se guarda en `sessionStorage` o, si se marca recordar, en `localStorage` |
| Admin (`/admin`) | Protegido por `adminGuard`. Sidebar: reservas del día, estadísticas, reseñas de demostración y perfil editable |
| Navbar | Fijo, menú móvil y enlaces a las rutas públicas y al panel. Barra de progreso en cada navegación |

---

## Arquitectura

Componentes **standalone** cargados con lazy loading. `HomeModule`, `LayoutModule` y `AdminModule` agrupan piezas de inicio, navbar y panel; el raíz importa home y layout. Las páginas también se cargan por ruta.

```
ReservaYaFront/
├── docs/
│   ├── Actividad 2 - ReservaYa.pdf
│   └── Actividad 4 - ReservaYa.pdf
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── api/
│   │   │   │   ├── api.config.ts          # API_BASE = /api/v1
│   │   │   │   ├── api.models.ts          # DTOs y toRestauranteData()
│   │   │   │   ├── restaurantes-api.ts
│   │   │   │   ├── reservas-api.ts
│   │   │   │   ├── auth-api.ts
│   │   │   │   ├── admin-api.ts
│   │   │   │   ├── errores-api.ts         # códigos de negocio → texto
│   │   │   │   └── estado-carga.ts        # cargando / lento / listo / error
│   │   │   ├── auth/
│   │   │   │   ├── sesion-admin.ts        # token, vigencia y almacenamiento
│   │   │   │   ├── auth.interceptor.ts    # Bearer en /admin y 401 → login
│   │   │   │   └── admin.guard.ts
│   │   │   └── ui/
│   │   │       └── estado-carga.ts        # skeleton, reintento y no encontrado
│   │   ├── data/
│   │   │   ├── restaurantes.interface.ts  # modelo de vista (slug incluido)
│   │   │   └── restaurantes.data.ts       # datos locales de demostración
│   │   ├── services/
│   │   │   └── reservation.service.ts     # selección + reserva confirmada
│   │   ├── features/
│   │   │   ├── home/                      # hero, info, populares, footer
│   │   │   ├── busqueda/
│   │   │   ├── detalle/
│   │   │   ├── reserva/
│   │   │   ├── confirmacion/
│   │   │   └── admin/
│   │   │       ├── pages/                 # admin-login, admin-pages
│   │   │       └── components/            # reservas, estadisticas, resenas, perfil
│   │   ├── layout/navbar/
│   │   ├── app.routes.ts
│   │   ├── app.config.ts
│   │   ├── app.ts / app.html              # navbar, outlet, barra de carga, animación
│   │   └── app.spec.ts
│   ├── index.html                         # lang=es, título ReservaYa
│   ├── main.ts                            # bootstrapApplication
│   └── styles.css                         # Tailwind v4 + paleta + fuente Ranade
├── angular.json                           # proxyConfig en ng serve
├── proxy.conf.json                        # /api → http://localhost:8000
├── netlify.toml                           # publish dist/ReservaYa/browser + proxy /api
├── package.json
├── tsconfig*.json
├── .postcssrc.json
└── .editorconfig
```

Cada feature suele tener `.ts` / `.html` y `.spec.ts`. Los estilos de componente van **inline** (schematic `inlineStyle: true`). `angular.json` copia lo que haya en `public/` al build; `index.html` apunta el favicon a `Logo.ico`.

---

## API

Base relativa: **`/api/v1`**. Así las cookies y el origen coinciden con el front.

| Entorno | Quién atiende `/api` |
|---|---|
| `ng serve` | `proxy.conf.json` → `http://localhost:8000` |
| Netlify | `netlify.toml` → `https://reservaya-api-07i6.onrender.com/api/:splat` |

Las lecturas públicas y del panel reintentan hasta 3 veces (1 s, 2 s, 4 s) si la respuesta es de red o de gateway (`0`, `502`, `503`, `504`), porque el plan gratuito de Render se duerme. A los 3 s de espera la vista marca la carga como lenta.

| Cliente | Método y ruta | Uso |
|---|---|---|
| `RestaurantesApi` | `GET /restaurantes` | Catálogo. Query: `q`, `zona`, `categoria` (repetible), `precio`, `rating_min` |
| `RestaurantesApi` | `GET /restaurantes/:slug` | Ficha |
| `ReservasApi` | `GET /restaurantes/:slug/disponibilidad` | Franjas `libre` / `agotada` y motivo (`cerrado`, `bloqueado`, `grupo_grande`, `sin_mesas`) |
| `ReservasApi` | `POST /restaurantes/:slug/reservas` | Crea la reserva; el servidor asigna mesa y código |
| `AuthApi` | `POST /auth/login` | Devuelve token, vencimiento, usuario, restaurante y slug |
| `AdminApi` | `GET /admin/reservas` | Reservas del día y resumen de mesas |
| `AdminApi` | `PATCH /admin/reservas/:id` | Estado `Confirmada` o `Cancelada` |
| `AdminApi` | `GET /admin/estadisticas` | Mes, ocupación semanal y franjas |
| `AdminApi` | `GET` / `PUT /admin/restaurante` | Lee y guarda el perfil |

`mensajeDeError()` traduce `detail` de la API (`fuera_de_horario`, `sin_mesa_disponible`, `credenciales_invalidas`, `no_autenticado`, etc.) a un texto en español. Un `422` pide revisar el formulario; un fallo de red o `5xx` avisa que no hubo comunicación con el servidor.

---

## Sesión del administrador

`SesionAdmin` (`providedIn: 'root'`) guarda `{ token, vence, usuario, restaurante, slug }` bajo la clave `reservaya.sesion-admin`.

- Sin «recordar»: `sessionStorage` (solo esa pestaña).
- Con «recordar»: `localStorage`.
- `activa` es verdadera solo si hay datos y `vence` aún no pasó.
- `authInterceptor` añade `Authorization: Bearer` únicamente a `${API_BASE}/admin`. Un `401` cierra la sesión y navega a `/admin/login`.
- `adminGuard` deja pasar a `/admin` con sesión vigente; si no, redirige al login.
- El login llega con las credenciales de demostración de **La Terraza**. Si ya hay sesión, salta directo al panel.

---

## Estado de la reserva

`ReservationService` mantiene el flujo `/detalle/:slug` → `/reserva` → `/confirmacion`. No usa `localStorage`: recargar pierde la selección.

| Signal / computed | Descripción |
|---|---|
| `restaurante` | Ficha devuelta por la API (o `null` si no se eligió) |
| `restauranteId` | Id numérico de esa ficha |
| `fecha`, `hora`, `personas` | Elegidos en detalle (`hora` por defecto `20:00`, `personas` `2`) |
| `nombre`, `telefono`, `correo`, `notas` | Contacto del formulario |
| `codigoReserva`, `mesa` | Los escribe `registrarReserva()` con la respuesta del `POST` |
| `fechaFormateada` | Fecha larga en `es-CO` |
| `fechaCorta` | Fecha corta + hora |

Si se abre `/reserva` sin restaurante en memoria, la vista vuelve a `/busqueda`. Si se abre `/confirmacion` sin código, vuelve a `/inicio`.

---

## Flujo de navegación

```
/  →  /inicio
        │
        ▼
     /busqueda          (query: zona, fecha, personas, categoria, precio, rating_min)
        │
        ▼
   /detalle/:slug       (disponibilidad por fecha y personas)
        │
        ▼
     /reserva  ──(POST ok)──►  /confirmacion  ──►  /inicio

 /login  →  /admin/login  ──(token)──►  /admin
                                         │
                                         ├─ reservas | estadísticas | reseñas | perfil
                                         └─ cerrar sesión → /admin/login
```

El raíz siempre muestra el **navbar** y una **barra de progreso** en `NavigationStart` / `NavigationEnd` (también en cancelación y error). Al terminar una navegación hace scroll al top.

---

## Rutas

| Ruta | Componente | Descripción |
|---|---|---|
| `/` | — | Redirección a `/inicio` |
| `/inicio` | `HomePages` | Hero, cómo funciona, populares, footer |
| `/busqueda` | `Busqueda` | Catálogo filtrado por query params |
| `/detalle/:slug` | `Detalle` | Ficha y disponibilidad. El slug llega por `withComponentInputBinding` |
| `/reserva` | `Reserva` | Formulario; `formValido` exige nombre, teléfono, correo y términos |
| `/confirmacion` | `Confirmacion` | Resumen, mesa y código del servidor |
| `/admin/login` | `AdminLogin` | Acceso del restaurante |
| `/login` | — | Redirección a `/admin/login` |
| `/admin` | `AdminPages` | Panel. `canActivate: [adminGuard]` |

Todas las páginas (salvo los redirects) usan `loadComponent`.

---

## Modelo de restaurante en la vista

La API responde en español (`nombre`, `ubicacion`, `precio_nivel`, …). `toRestauranteData()` lo pasa a `RestaurantesData`:

```typescript
interface RestaurantesData {
  id: number;
  slug: string;
  name: string;
  description: string;
  location: string;
  image: string;
  imageFood: string;
  rating: number;
  value: string;       // '$'.repeat(precio_nivel)
  category: string;
  schedule: string;
  phone: string;
  page: string;
  popular: boolean;
}
```

El archivo `restaurantes.data.ts` conserva cinco locales de Medellín (La Terraza, Casa del Mar, Hogareños, Sushi Osaka y El Fogón Paisa) como referencia local. El listado de inicio y de búsqueda no lee ese array.

---

## Paleta (`src/styles.css`)

Definida con `@theme` de Tailwind v4. Cuerpo: `font-family: 'Ranade', sans-serif`. El foco visible usa `--color-primary-strong`. Con `prefers-reduced-motion: reduce` se acortan animaciones y transiciones.

| Variable | Color | Uso |
|---|---|---|
| `--color-primary` | `#E8602A` | Botones, acentos, logo |
| `--color-secondary` | `#AD461D` | Hover |
| `--color-primary-strong` | `#C2410C` | Texto y botones con contraste AA |
| `--color-primary-strong-hover` | `#AD461D` | Hover de esos botones |
| `--color-background` | `#F8F7F4` | Fondo de páginas |
| `--color-surface` | `#0E0E0E` | Navbar y sidebar admin |
| `--color-dark` | `#333333` | Texto principal |
| `--color-light` | `#FFFFFF` | Superficies y texto claro |
| `--color-gray` | `#A9A9A9` | Texto secundario sobre imagen |
| `--color-muted` | `#6B6B6B` | Texto secundario sobre fondo claro |
| `--color-success` / `--color-success-text` | `#4CAF50` / `#2E7D32` | Confirmada |
| `--color-error` / `--color-error-text` | `#F44336` / `#C62828` | Cancelada y alertas |
| `--color-chip-disabled` | `#F0EEEA` | Skeleton de carga |

---

## Vistas

### Inicio
- Hero con imagen, copy y campos de ciudad, fecha y personas. El botón «Buscar mesas» va a `/busqueda` sin aplicar esos campos.
- Tres pasos: Busca, Elige, Reserva.
- Cards de restaurantes con `popular: true`, traídas de `RestaurantesApi.listar()`.
- Footer: «Registrar mi restaurante» → `/admin/login`.

### Búsqueda
- Filtros en la URL: `zona`, `fecha`, `personas`, `categoria` (varias), `precio` (1–3) y `rating_min` (4.5, 4, 3.5).
- Zona, fecha y personas se aplican al pulsar Buscar. Categoría, precio y rating cambian la query al instante.
- La petición usa zona, categorías, precio y rating mínimo. `EstadoCargaComponent` cubre carga, error y reintento.

### Detalle
- Galería, categoría, precio, horario, teléfono y reseñas de ejemplo.
- Fecha desde hoy. Comensales: 1–8. Al cambiar fecha o personas se consulta la disponibilidad.
- Motivos sin cupo: cerrado, bloqueado, grupo grande o sin mesas. Si la consulta falla, se puede intentar reservar con los horarios de respaldo (`12:00`–`21:00`).
- `hacerReserva()` escribe el restaurante y la selección en `ReservationService` y navega a `/reserva`.

### Reserva
- Resumen (restaurante, fecha formateada, hora, personas, dirección).
- Validación local: términos y campos de contacto no vacíos.
- El `POST` persiste la reserva. El código y la mesa llegan en la respuesta, no se generan en el cliente.

### Confirmación
- Datos del servicio: restaurante en memoria, fecha, hora, personas, mesa y código.

### Admin
- Login con usuario, contraseña, mostrar/ocultar y opción de recordar.
- Sidebar: Reservas, Estadísticas, Reseñas y Perfil. El nombre del local sale de la sesión. Cerrar sesión borra el token.
- **Reservas:** resumen del día (cantidad, mesas libres/totales, ocupación, pendientes), filtro por estado y acciones Confirmar / Cancelar.
- **Estadísticas:** reservas del mes, calificación, ocupación promedio, barras semanales y franja con más reservas.
- **Reseñas:** listado y distribución de demostración (no llama a la API).
- **Perfil:** carga y guarda nombre, categoría, descripción, dirección, teléfono, web, horario, capacidad, precio e imagen.

---

## Instalación y uso

```bash
git clone https://github.com/KevinnC18/ReservaYa.git
cd ReservaYa

npm install --legacy-peer-deps

npm start
# http://localhost:4200
# /api se proxea a http://localhost:8000

npm test
npm run build
npm run watch   # build de desarrollo en watch
```

`--legacy-peer-deps` evita conflictos de resolución (las dependencias Angular están alineadas en `21.2.12`). Para el flujo completo hace falta el backend en el puerto 8000, o el proxy de producción si se despliega en Netlify.

### Producción (Netlify)

`netlify.toml`:

- Build: `npm ci && npm run build`
- Node 22
- Publish: `dist/ReservaYa/browser`
- `/api/*` → API en Render (status 200, `force`)
- `/*` → `/index.html` (status 200) para el router de Angular

---

## Tests

**Vitest** + `@angular/build:unit-test`. Hay **22** archivos `.spec.ts`.

```bash
npm test
```

| Área | Specs | Enfoque |
|---|---|---|
| Home | `hero`, `restaurantes`, `info`, `footer`, `home-pages` | Render de inicio y populares |
| Catálogo y reserva | `busqueda`, `detalle`, `reserva`, `confirmacion` | Filtros, disponibilidad, formulario y código |
| Admin | `admin-pages`, `reservas`, `estadisticas`, `resenas`, `perfil` | Sesión, secciones, estados y perfil |
| Núcleo | `restaurantes-api`, `reservas-api`, `api.models`, `estado-carga`, `auth` | Query params, DTOs, reintentos y guard |
| UI compartida | `core/ui/estado-carga`, `navbar`, `app` | Carga, navbar y título `ReservaYa` |

---

## Licencia

Este proyecto es de carácter académico y pertenece al grupo de:
Kevin Correal, Leonardo Guzmán y Saleth Ibarra.

## Repositorios

- **Frontend (este proyecto):** [KevinnC18/ReservaYa](https://github.com/KevinnC18/ReservaYa)
- **Backend:** [leonardeco/ReservaYaback](https://github.com/leonardeco/reservayabackend)
