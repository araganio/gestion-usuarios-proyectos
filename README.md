# Gestión de usuarios y proyectos

Sistema web para administrar usuarios y proyectos, con inicio de sesión por roles (administrador y usuario).

El repositorio tiene las dos partes del sistema:

| Carpeta | Qué es | Tecnología | Puerto |
|---|---|---|---|
| [`backend/`](backend) | API REST: autenticación con JWT, usuarios, proyectos y asignaciones | Node.js, Express, Sequelize, PostgreSQL | 3000 |
| [`frontend/`](frontend) | Interfaz web: login, panel con el rol, gestión de proyectos y usuarios | Angular, Angular Material | 4200 |

El frontend consume la API del backend, así que primero se enciende el backend.

## Cómo ejecutarlo

### 1. Base de datos y backend

```bash
cd backend
npm install
```

Crea la base de datos con los scripts de `backend/database` y copia `backend/.env.example` como `backend/.env` con tus valores (ver [backend/README.md](backend/README.md)).

```bash
npm run dev
```

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm start
```

Abre `http://localhost:4200`.

## Funcionalidades

- **Autenticación:** inicio de sesión, reconocimiento del rol y rol visible en el panel principal.
- **Proyectos (administrador):** crear, listar, editar, eliminar y ver el detalle; asignar usuarios, ver los asignados y quitarlos.
- **Proyectos (usuario):** ve solo los proyectos en los que está asignado.
- **Usuarios (administrador):** gestión de usuarios.
