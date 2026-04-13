# commerce-frontend

Frontend del sistema de comercio electrónico. Aplicación SPA (Single Page Application) construida con **React + Vite** que consume la API REST del backend. Permite a usuarios navegar el catálogo, publicar artículos como vendedores y gestionar la plataforma desde un panel de administración.

---

## Tabla de contenidos

- [Tecnologías](#tecnologías)
- [Requisitos previos](#requisitos-previos)
- [Variables de entorno](#variables-de-entorno)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Scripts disponibles](#scripts-disponibles)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Rutas de la aplicación](#rutas-de-la-aplicación)
- [Roles y acceso](#roles-y-acceso)

---

## Tecnologías

| Tecnología | Uso |
|---|---|
| [React 18](https://react.dev/) | Librería UI |
| [Vite 5](https://vitejs.dev/) | Bundler y servidor de desarrollo |
| [React Router DOM v6](https://reactrouter.com/) | Enrutamiento del lado del cliente |
| [Axios](https://axios-http.com/) | Cliente HTTP hacia el backend |
| [Tailwind CSS 3](https://tailwindcss.com/) | Estilos utilitarios |
| [Lucide React](https://lucide.dev/) | Iconos |
| [React Hot Toast](https://react-hot-toast.com/) | Notificaciones tipo toast |
| [date-fns](https://date-fns.org/) | Formateo de fechas |
| [Visual Studio Code](https://code.visualstudio.com/) | Editor de código recomendado |

---

## Requisitos previos

Antes de levantar el frontend asegúrate de tener lo siguiente instalado y disponible:

### Software necesario

- **Node.js** v18 o superior — [descargar](https://nodejs.org/)
- **npm** v9 o superior (incluido con Node.js)

Verificar versiones:

```bash
node -v
npm -v
```

### Backend corriendo

El frontend **requiere que el backend esté corriendo** para funcionar. Todas las peticiones de datos, autenticación e imágenes se realizan hacia la API REST.

Por defecto el frontend espera el backend en `http://localhost:3000`. Asegúrate de que:

1. El backend esté iniciado y escuchando en ese puerto.
2. La base de datos del backend esté conectada y migrada.
3. El servidor de archivos estáticos/uploads del backend esté activo (para las imágenes de artículos).

> Si el backend corre en un puerto o host diferente, ajusta las variables de entorno (ver sección siguiente).

---

## Variables de entorno

El proyecto usa variables de entorno con el prefijo `VITE_` para exponerlas al cliente a través de `import.meta.env`.

### Configuración

1. Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

2. Edita `.env` con los valores correspondientes a tu entorno local:

```env
# URL base de la API REST del backend (incluye /api al final)
VITE_API_URL=http://localhost:3000/api

# URL base del servidor de archivos estáticos del backend (sin /api)
# Se usa para construir las URLs de las imágenes de artículos
VITE_UPLOADS_URL=http://localhost:3000
```

> El archivo `.env` está incluido en `.gitignore` y nunca debe subirse al repositorio.

---

## Instalación y ejecución local

Sigue estos pasos en orden para levantar el proyecto localmente.

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
# Edita .env si el backend corre en un host/puerto diferente a localhost:3000
```

### 4. Asegurarte de que el backend esté corriendo

Levanta el backend en otro terminal antes de continuar. El frontend no puede funcionar sin él.

### 5. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en: **[http://localhost:5173](http://localhost:5173)**

---

## Scripts disponibles

| Script | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo con Vite (hot reload) |
| `npm run build` | Genera el build de producción en la carpeta `dist/` |
| `npm run preview` | Sirve localmente el build de producción para previsualizar |

---

## Estructura del proyecto

```
frontend/
├── public/                    # Archivos estáticos públicos
├── src/
│   ├── api/
│   │   └── axios.js           # Instancia compartida de Axios con interceptores
│   ├── components/
│   │   ├── guards/            # Guardianes de rutas (ProtectedRoute, AdminRoute, etc.)
│   │   ├── layout/            # Layouts y componentes estructurales (Navbar, Footer, etc.)
│   │   └── ui/                # Componentes reutilizables (cards, modals, tablas, etc.)
│   ├── context/
│   │   ├── AuthContext.jsx    # Contexto de autenticación global
│   │   └── NotificationsContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useNotifications.js
│   ├── pages/
│   │   ├── admin/             # Páginas del panel de administración
│   │   ├── public/            # Páginas públicas (home, catálogo, login, etc.)
│   │   └── vendedor/          # Páginas exclusivas para vendedores
│   ├── utils/
│   │   ├── constants.js       # Constantes globales (UPLOADS_URL, imageUrl, etc.)
│   │   ├── formatDate.js
│   │   └── formatPrice.js
│   ├── App.jsx                # Definición de todas las rutas
│   ├── main.jsx               # Punto de entrada, providers globales
│   └── index.css              # Estilos globales y directivas de Tailwind
├── .env.example               # Plantilla de variables de entorno
├── index.html                 # HTML base de Vite
├── vite.config.js             # Configuración de Vite (puerto 5173)
├── tailwind.config.js         # Configuración de Tailwind CSS
└── package.json
```

---

## Rutas de la aplicación

### Públicas (sin autenticación)

| Ruta | Descripción |
|---|---|
| `/` | Página de inicio |
| `/catalogo` | Catálogo de artículos |
| `/catalogo/:id` | Detalle de un artículo |
| `/buscar` | Búsqueda de artículos |

### Solo para usuarios no autenticados

| Ruta | Descripción |
|---|---|
| `/login` | Inicio de sesión |
| `/registro` | Registro de nuevo usuario |
| `/recuperar` | Solicitud de recuperación de contraseña |
| `/restablecer` | Restablecimiento de contraseña |

### Autenticadas (cualquier usuario logueado)

| Ruta | Descripción |
|---|---|
| `/perfil` | Ver y editar perfil |
| `/notificaciones` | Bandeja de notificaciones |

### Solo vendedores

| Ruta | Descripción |
|---|---|
| `/mis-articulos` | Gestión de artículos propios |

### Solo administradores

| Ruta | Descripción |
|---|---|
| `/admin` | Dashboard principal |
| `/admin/usuarios` | Listado de usuarios |
| `/admin/usuarios/:id` | Detalle de un usuario |
| `/admin/articulos` | Listado de artículos (admin) |
| `/admin/articulos/:id` | Detalle de artículo (admin) |
| `/admin/aprobar` | Aprobación de artículos pendientes |
| `/admin/historial` | Historial de moderación |
| `/admin/historial-usuarios` | Historial de acciones de usuarios |
| `/admin/categorias` | Gestión de categorías |
| `/admin/perfil` | Perfil del administrador |
| `/admin/notificaciones` | Notificaciones del administrador |

---

## Roles y acceso

La aplicación maneja tres roles de usuario, controlados mediante guardianes de ruta (`src/components/guards/`):

| Rol | Acceso |
|---|---|
| **Invitado** | Catálogo, detalle de artículos, búsqueda |
| **Usuario / Vendedor** | Todo lo anterior + perfil, notificaciones y gestión de sus propios artículos |
| **Administrador** | Acceso completo incluyendo el panel de administración (`/admin/*`) |

La autenticación se gestiona mediante JWT almacenado en `localStorage`. El token se adjunta automáticamente a cada petición HTTP a través del interceptor de Axios. Si el token expira o es inválido (respuesta 401/403), la aplicación redirige automáticamente al login.
