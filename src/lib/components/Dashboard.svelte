<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { signOut } from 'firebase/auth';
	import { collection, addDoc, updateDoc, deleteDoc, doc, query, where, onSnapshot } from 'firebase/firestore';
	import { auth, db } from '$lib/firebase';
	import { user, authReady } from '$lib/stores/auth';
	import NoteForm from '$lib/components/NoteForm.svelte';
	import NoteItem from '$lib/components/NoteItem.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';

	let notes = $state<Array<{ id: string; title: string; content: string }>>([]);
	let currentUser = $state(auth.currentUser);
	let editingNoteId = $state<string | null>(null);
	let formTitle = $state('');
	let formContent = $state('');
	let loading = $state(false);
	let ready = $state(false);
	let unsubscribeNotes: (() => void) | null = null;
	let toast = $state<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
	let showDeleteConfirm = $state(false);
	let noteToDelete = $state<string | null>(null);
	let notificationChecked = $state(false);

	// Verificar autenticación
	onMount(() => {
		let unsubscribeUser: (() => void) | null = null;

		const unsubscribeAuth = authReady.subscribe((isReady) => {
			if (isReady) {
				unsubscribeUser = user.subscribe((u) => {
					if (!u) {
						goto('/login');
					} else {
						currentUser = u;
						ready = true;
						loadNotes();
					}
				});
			}
		});

		return () => {
			unsubscribeAuth();
			if (unsubscribeUser) {
				unsubscribeUser();
			}
			// Limpiar listener de notas al desmontar
			if (unsubscribeNotes) {
				unsubscribeNotes();
				unsubscribeNotes = null;
			}
		};
	});

	// Verificar notificaciones de login/register cuando la página está lista
	$effect(() => {
		if (ready && !notificationChecked) {
			const loginParam = $page.url.searchParams.get('login');
			const registerParam = $page.url.searchParams.get('register');

			if (loginParam === 'success') {
				notificationChecked = true;
				showToast('Sesión iniciada correctamente', 'success');
				// Limpiar el parámetro de la URL
				goto('/dashboard', { replaceState: true });
			} else if (registerParam === 'success') {
				notificationChecked = true;
				showToast('Cuenta creada exitosamente', 'success');
				// Limpiar el parámetro de la URL
				goto('/dashboard', { replaceState: true });
			}
		}
	});

	function loadNotes() {
		if (!currentUser) return;

		// Limpiar listener anterior si existe
		if (unsubscribeNotes) {
			unsubscribeNotes();
			unsubscribeNotes = null;
		}

		const notesRef = collection(db, 'notes');
		const q = query(notesRef, where('userId', '==', currentUser.uid));

		unsubscribeNotes = onSnapshot(
			q,
			(snapshot) => {
				notes = snapshot.docs.map((doc) => ({
					id: doc.id,
					title: doc.data().title,
					content: doc.data().content
				}));
			},
			(error) => {
				// Ignorar errores de permisos cuando el usuario cierra sesión
				if (error.code !== 'permission-denied') {
					console.error('Error al cargar notas:', error);
				}
			}
		);
	}

	async function handleSave() {
		if (!currentUser) return;

		loading = true;
		try {
			if (editingNoteId) {
				// Actualizar nota existente
				const noteRef = doc(db, 'notes', editingNoteId);
				await updateDoc(noteRef, {
					title: formTitle,
					content: formContent
				});
				editingNoteId = null;
				showToast('Nota actualizada correctamente', 'success');
			} else {
				// Crear nueva nota
				await addDoc(collection(db, 'notes'), {
					title: formTitle,
					content: formContent,
					userId: currentUser.uid,
					createdAt: new Date()
				});
				showToast('Nota creada correctamente', 'success');
			}
			formTitle = '';
			formContent = '';
		} catch (error: any) {
			console.error('Error al guardar nota:', error);
			showToast('Error al guardar la nota: ' + error.message, 'error');
		} finally {
			loading = false;
		}
	}

	function showToast(message: string, type: 'success' | 'error' | 'info') {
		toast = { message, type };
	}

	function handleEdit(noteId: string) {
		const note = notes.find((n) => n.id === noteId);
		if (note) {
			editingNoteId = noteId;
			formTitle = note.title;
			formContent = note.content;
			// Scroll suave al formulario
			setTimeout(() => {
				document.querySelector('.note-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}, 100);
		}
	}

	function handleDelete(noteId: string) {
		noteToDelete = noteId;
		showDeleteConfirm = true;
	}

	async function confirmDelete() {
		if (noteToDelete) {
			try {
				await deleteDoc(doc(db, 'notes', noteToDelete));
				showToast('Nota eliminada correctamente', 'success');
			} catch (error: any) {
				showToast('Error al eliminar la nota', 'error');
			}
		}
		showDeleteConfirm = false;
		noteToDelete = null;
	}

	function cancelDelete() {
		showDeleteConfirm = false;
		noteToDelete = null;
	}

	function handleCancel() {
		editingNoteId = null;
		formTitle = '';
		formContent = '';
	}

	async function handleLogout() {
		try {
			// Limpiar listener de notas antes de cerrar sesión
			if (unsubscribeNotes) {
				unsubscribeNotes();
				unsubscribeNotes = null;
			}
			await signOut(auth);
			// Redirigir con parámetro para mostrar notificación en login
			goto('/login?logout=success');
		} catch (error: any) {
			console.error('Error al cerrar sesión:', error);
			showToast('Error al cerrar sesión', 'error');
		}
	}
</script>

{#if !ready}
	<div class="loading-container">
		<div class="loading">Cargando...</div>
	</div>
{:else}
<div class="dashboard">
	<header class="dashboard-header">
		<div class="header-content">
			<div class="header-left">
				<div class="app-logo">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
						<polyline points="14 2 14 8 20 8"></polyline>
						<line x1="16" y1="13" x2="8" y2="13"></line>
						<line x1="16" y1="17" x2="8" y2="17"></line>
					</svg>
				</div>
				<div>
					<h1>NotasApp</h1>
					<p class="user-email">{currentUser?.email}</p>
				</div>
			</div>
			<button class="btn btn-logout" onclick={handleLogout}>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
					<polyline points="16 17 21 12 16 7"></polyline>
					<line x1="21" y1="12" x2="9" y2="12"></line>
				</svg>
				<span>Cerrar Sesión</span>
			</button>
		</div>
	</header>

	<div class="dashboard-content">
		<div class="form-section" class:editing={editingNoteId !== null}>
			<div class="section-header">
				<div>
					<h2 class="section-title">
						{#if editingNoteId}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
								<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
							</svg>
							Editar Nota
						{:else}
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<line x1="12" y1="5" x2="12" y2="19"></line>
								<line x1="5" y1="12" x2="19" y2="12"></line>
							</svg>
							Nueva Nota
						{/if}
					</h2>
					<p class="section-description">
						{editingNoteId ? 'Modifica los detalles de tu nota' : 'Agrega una nueva nota a tu colección'}
					</p>
				</div>
			</div>
			<NoteForm
				bind:title={formTitle}
				bind:content={formContent}
				submitLabel={editingNoteId ? 'Actualizar Nota' : 'Crear Nota'}
				onCancel={editingNoteId ? handleCancel : undefined}
				on:save={handleSave}
			/>
		</div>

		<div class="notes-section">
			<div class="section-header">
				<div>
					<h2 class="section-title">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
							<polyline points="14 2 14 8 20 8"></polyline>
							<line x1="16" y1="13" x2="8" y2="13"></line>
							<line x1="16" y1="17" x2="8" y2="17"></line>
						</svg>
						Mis Notas
					</h2>
					<p class="section-description">Gestiona todas tus notas personales</p>
				</div>
				<span class="notes-count">{notes.length}</span>
			</div>
			{#if notes.length === 0}
				<div class="empty-state">
					<div class="empty-icon">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
							<polyline points="14 2 14 8 20 8"></polyline>
							<line x1="16" y1="13" x2="8" y2="13"></line>
							<line x1="16" y1="17" x2="8" y2="17"></line>
						</svg>
					</div>
					<p class="empty-message">No tienes notas aún</p>
					<p class="empty-hint">Comienza creando tu primera nota usando el formulario de arriba</p>
				</div>
			{:else}
				<div class="notes-grid">
					{#each notes as note (note.id)}
						<NoteItem {note} onEdit={handleEdit} onDelete={handleDelete} />
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>

{#if showDeleteConfirm}
	<ConfirmDialog
		title="Eliminar Nota"
		message="¿Estás seguro de que quieres eliminar esta nota? Esta acción no se puede deshacer."
		confirmText="Eliminar"
		cancelText="Cancelar"
		onConfirm={confirmDelete}
		onCancel={cancelDelete}
	/>
{/if}

{#if toast}
	<div class="toast-container">
		<Toast
			message={toast.message}
			type={toast.type}
			onClose={() => (toast = null)}
		/>
	</div>
{/if}
{/if}

<style>
	.dashboard {
		min-height: 100vh;
		background: #f1f5f9;
		padding: 32px 24px;
		position: relative;
	}

	.dashboard-header {
		background: white;
		padding: 24px 32px;
		border-radius: 16px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
		margin-bottom: 32px;
		border: 1px solid #e2e8f0;
	}

	.header-content {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.app-logo {
		width: 48px;
		height: 48px;
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
	}

	.app-logo svg {
		width: 24px;
		height: 24px;
	}

	.header-content h1 {
		margin: 0 0 4px 0;
		color: #0f172a;
		font-size: 24px;
		font-weight: 700;
		letter-spacing: -0.3px;
	}

	.user-email {
		margin: 0;
		color: #64748b;
		font-size: 14px;
		font-weight: 400;
	}

	.btn-logout {
		background: #ffffff;
		color: #64748b;
		padding: 10px 20px;
		border: 1.5px solid #e2e8f0;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		gap: 8px;
		font-family: inherit;
	}

	.btn-logout:hover {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #475569;
	}

	.btn-logout svg {
		width: 16px;
		height: 16px;
	}

	.dashboard-content {
		max-width: 1080px;
		margin: 0 auto;
	}

	.form-section {
		background: white;
		padding: 32px;
		border-radius: 16px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
		margin-bottom: 32px;
		transition: all 0.3s;
		border: 1px solid #e2e8f0;
	}

	.form-section.editing {
		border-color: #6366f1;
		box-shadow: 0 4px 12px rgba(99, 102, 241, 0.15), 0 0 0 1px rgba(99, 102, 241, 0.1);
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 24px;
		padding-bottom: 20px;
		border-bottom: 1px solid #e2e8f0;
	}

	.section-title {
		margin: 0 0 6px 0;
		color: #0f172a;
		font-size: 20px;
		font-weight: 700;
		display: flex;
		align-items: center;
		gap: 10px;
		letter-spacing: -0.3px;
	}

	.section-title svg {
		width: 22px;
		height: 22px;
		color: #6366f1;
	}

	.section-description {
		margin: 0;
		color: #64748b;
		font-size: 14px;
		font-weight: 400;
	}

	.notes-section {
		background: white;
		padding: 32px;
		border-radius: 16px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
		border: 1px solid #e2e8f0;
	}

	.notes-count {
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		color: white;
		padding: 8px 16px;
		border-radius: 12px;
		font-size: 16px;
		font-weight: 700;
		min-width: 48px;
		text-align: center;
		box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25);
	}

	.empty-state {
		text-align: center;
		padding: 80px 20px;
	}

	.empty-icon {
		width: 80px;
		height: 80px;
		margin: 0 auto 24px;
		color: #cbd5e1;
		opacity: 0.6;
	}

	.empty-icon svg {
		width: 100%;
		height: 100%;
	}

	.empty-message {
		color: #475569;
		font-size: 18px;
		font-weight: 600;
		margin: 0 0 8px 0;
	}

	.empty-hint {
		color: #94a3b8;
		font-size: 14px;
		margin: 0;
	}

	.notes-grid {
		display: grid;
		gap: 16px;
	}

	.loading-container {
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 100vh;
		background: #f1f5f9;
	}

	.loading {
		color: #64748b;
		font-size: 18px;
		font-weight: 500;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.loading::after {
		content: '';
		width: 20px;
		height: 20px;
		border: 3px solid #e2e8f0;
		border-top-color: #6366f1;
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.toast-container {
		position: fixed;
		top: 24px;
		right: 24px;
		z-index: 2000;
	}
</style>

