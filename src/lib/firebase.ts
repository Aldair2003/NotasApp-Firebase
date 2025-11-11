import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuración de Firebase
const firebaseConfig = {
	apiKey: 'AIzaSyChDWFPXHe3KZFS6Fd0hvcthNwuaX4n2N8',
	authDomain: 'svelte-firebase-82815.firebaseapp.com',
	projectId: 'svelte-firebase-82815',
	storageBucket: 'svelte-firebase-82815.firebasestorage.app',
	messagingSenderId: '134934322776',
	appId: '1:134934322776:web:5bc19c10ca2a7d158ab42d'
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;

