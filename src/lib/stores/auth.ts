import { writable } from 'svelte/store';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../firebase';

// Store para el usuario autenticado
export const user = writable<User | null>(null);
// Store para saber si Firebase ya verificó el estado de autenticación
export const authReady = writable<boolean>(false);

// Inicializar el listener de autenticación
onAuthStateChanged(auth, (currentUser) => {
	user.set(currentUser);
	authReady.set(true);
});

