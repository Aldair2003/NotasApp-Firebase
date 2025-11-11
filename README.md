# NotasApp - Aplicación de Gestión de Notas

Aplicación web desarrollada con Svelte y Firebase para gestionar notas personales.

## Características

- ✅ Autenticación de usuarios (Registro e Inicio de sesión)
- ✅ Crear, leer, actualizar y eliminar notas (CRUD)
- ✅ Sincronización en tiempo real con Firestore
- ✅ Interfaz moderna y responsiva
- ✅ Protección de rutas (solo usuarios autenticados)

## Requisitos Previos

- Node.js (versión 18 o superior)
- npm o yarn
- Cuenta de Firebase

## Instalación

1. Clona o descarga este repositorio
2. Instala las dependencias:

```bash
npm install
```

## Configuración de Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita **Authentication** con el proveedor **Email/Password**
4. Habilita **Firestore Database** (modo de prueba o producción)
5. Obtén la configuración de tu proyecto:
   - Ve a Configuración del proyecto (⚙️) > Configuración general
   - En "Tus aplicaciones", selecciona la web (</>) o crea una nueva
   - Copia el objeto `firebaseConfig`

6. Abre el archivo `src/lib/firebase.ts` y reemplaza los valores de configuración:

```typescript
const firebaseConfig = {
	apiKey: 'TU_API_KEY',
	authDomain: 'TU_AUTH_DOMAIN',
	projectId: 'TU_PROJECT_ID',
	storageBucket: 'TU_STORAGE_BUCKET',
	messagingSenderId: 'TU_MESSAGING_SENDER_ID',
	appId: 'TU_APP_ID'
};
```

## Reglas de Firestore

Configura las siguientes reglas de seguridad en Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notes/{noteId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Ejecutar la Aplicación

Para ejecutar en modo desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## Estructura del Proyecto

```
src/
├── lib/
│   ├── components/
│   │   ├── NoteForm.svelte    # Formulario reutilizable para crear/editar notas
│   │   └── NoteItem.svelte    # Componente para mostrar una nota individual
│   ├── stores/
│   │   └── auth.ts            # Store de Svelte para el estado de autenticación
│   └── firebase.ts            # Configuración de Firebase
└── routes/
    ├── +page.svelte           # Página principal (redirige según autenticación)
    ├── login/
    │   └── +page.svelte       # Página de inicio de sesión
    ├── register/
    │   └── +page.svelte       # Página de registro
    └── dashboard/
        └── +page.svelte       # Dashboard principal (requiere autenticación)
```

## Funcionalidades Implementadas

### 1. Autenticación
- **Login.svelte**: Formulario de inicio de sesión con validación
- **Register.svelte**: Formulario de registro con validación de contraseñas
- Manejo de errores y mensajes informativos
- Redirección automática según el estado de autenticación

### 2. Dashboard
- Protección de rutas (solo usuarios autenticados)
- Lista de notas en tiempo real
- Formulario para crear nuevas notas
- Botón de cierre de sesión

### 3. Gestión de Notas
- **Crear**: Formulario para agregar nuevas notas
- **Leer**: Lista todas las notas del usuario autenticado
- **Actualizar**: Botón de edición que carga la nota en el formulario
- **Eliminar**: Botón de eliminación con confirmación

### 4. Componentes
- **NoteForm.svelte**: Componente reutilizable para crear y editar notas
- **NoteItem.svelte**: Componente para mostrar cada nota con botones de acción

## Tecnologías Utilizadas

- **SvelteKit**: Framework para la aplicación
- **Firebase Authentication**: Autenticación de usuarios
- **Firebase Firestore**: Base de datos en tiempo real
- **TypeScript**: Tipado estático
- **Vite**: Herramienta de construcción

## Notas Importantes

- Las notas están asociadas al UID del usuario autenticado
- La sincronización es en tiempo real gracias a `onSnapshot` de Firestore
- Las rutas están protegidas: si no estás autenticado, serás redirigido al login
- Los estilos son básicos pero funcionales y ordenados

## Construcción para Producción

Para crear una versión optimizada para producción:

```bash
npm run build
```

Para previsualizar la versión de producción:

```bash
npm run preview
```

## Licencia

Este proyecto fue desarrollado como parte de una evaluación académica.
