<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { createUserWithEmailAndPassword } from 'firebase/auth';
	import { auth } from '$lib/firebase';
	import Toast from '$lib/components/Toast.svelte';

	let email = $state('');
	let password = $state('');
	let confirmPassword = $state('');
	let error = $state('');
	let loading = $state(false);
	let toast = $state<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

	onMount(() => {
		// Deshabilitar scroll en el body cuando Register está activo
		document.body.style.overflow = 'hidden';
		document.body.style.height = '100vh';
	});

	onDestroy(() => {
		// Restaurar scroll cuando el componente se desmonta
		document.body.style.overflow = '';
		document.body.style.height = '';
	});

	function showToast(message: string, type: 'success' | 'error' | 'info') {
		toast = { message, type };
	}

	function getErrorMessage(errorCode: string): string {
		const errorMessages: Record<string, string> = {
			'auth/invalid-credential': 'Correo electrónico o contraseña incorrectos',
			'auth/user-not-found': 'No existe una cuenta con este correo electrónico',
			'auth/wrong-password': 'Contraseña incorrecta',
			'auth/invalid-email': 'El correo electrónico no es válido',
			'auth/user-disabled': 'Esta cuenta ha sido deshabilitada',
			'auth/too-many-requests': 'Demasiados intentos fallidos. Intenta más tarde',
			'auth/network-request-failed': 'Error de conexión. Verifica tu internet',
			'auth/email-already-in-use': 'Este correo electrónico ya está registrado',
			'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
			'auth/operation-not-allowed': 'Esta operación no está permitida'
		};

		return errorMessages[errorCode] || 'Error al crear la cuenta. Intenta nuevamente';
	}

	async function handleRegister() {
		error = '';
		loading = true;

		if (!email || !password || !confirmPassword) {
			error = 'Por favor, completa todos los campos';
			loading = false;
			return;
		}

		if (password !== confirmPassword) {
			error = 'Las contraseñas no coinciden';
			loading = false;
			return;
		}

		if (password.length < 6) {
			error = 'La contraseña debe tener al menos 6 caracteres';
			loading = false;
			return;
		}

		try {
			await createUserWithEmailAndPassword(auth, email, password);
			// Redirigir con parámetro para mostrar notificación en dashboard
			goto('/dashboard?register=success');
		} catch (err: any) {
			const errorCode = err.code || '';
			const friendlyMessage = getErrorMessage(errorCode);
			error = friendlyMessage;
			showToast(friendlyMessage, 'error');
			loading = false;
		}
	}
</script>

<div class="container">
	<div class="auth-wrapper">
		<div class="auth-card">
			<div class="auth-header">
				<div class="logo">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
						<circle cx="8.5" cy="7" r="4"></circle>
						<path d="M20 8v6M23 11h-6"></path>
					</svg>
				</div>
				<h1>Crea tu cuenta</h1>
				<p class="subtitle">Comienza a gestionar tus notas</p>
			</div>

			{#if error}
				<div class="error-message">
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="12" cy="12" r="10"></circle>
						<line x1="12" y1="8" x2="12" y2="12"></line>
						<line x1="12" y1="16" x2="12.01" y2="16"></line>
					</svg>
					<span>{error}</span>
				</div>
			{/if}

			<form onsubmit={(e) => { e.preventDefault(); handleRegister(); }}>
				<div class="form-group">
					<label for="email">Correo electrónico</label>
					<div class="input-wrapper">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
							<polyline points="22,6 12,13 2,6"></polyline>
						</svg>
						<input
							type="email"
							id="email"
							bind:value={email}
							placeholder="nombre@ejemplo.com"
							required
							disabled={loading}
						/>
					</div>
				</div>

				<div class="form-group">
					<label for="password">Contraseña</label>
					<div class="input-wrapper">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
							<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
						</svg>
						<input
							type="password"
							id="password"
							bind:value={password}
							placeholder="Mínimo 6 caracteres"
							required
							disabled={loading}
							minlength="6"
						/>
					</div>
				</div>

				<div class="form-group">
					<label for="confirmPassword">Confirmar contraseña</label>
					<div class="input-wrapper">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
							<path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
						</svg>
						<input
							type="password"
							id="confirmPassword"
							bind:value={confirmPassword}
							placeholder="Repite tu contraseña"
							required
							disabled={loading}
							minlength="6"
						/>
					</div>
				</div>

				<button type="submit" disabled={loading} class="btn btn-primary">
					{#if loading}
						<svg class="spinner" viewBox="0 0 24 24">
							<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.25"></circle>
							<path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
						</svg>
						<span>Creando cuenta...</span>
					{:else}
						<span>Crear cuenta</span>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M5 12h14M12 5l7 7-7 7"></path>
						</svg>
					{/if}
				</button>
			</form>

			<div class="auth-footer">
				<p>¿Ya tienes cuenta? <a href="/login">Inicia sesión</a></p>
			</div>
		</div>
	</div>
</div>

{#if toast}
	<div class="toast-container">
		<Toast
			message={toast.message}
			type={toast.type}
			onClose={() => (toast = null)}
		/>
	</div>
{/if}

<style>
	.container {
		height: 100vh;
		max-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 20px;
		position: relative;
		overflow: hidden;
		box-sizing: border-box;
	}

	.container::before {
		content: '';
		position: absolute;
		top: -50%;
		right: -50%;
		width: 200%;
		height: 200%;
		background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
		background-size: 60px 60px;
		animation: float 20s ease-in-out infinite;
		z-index: 0;
	}

	.container::after {
		content: '';
		position: absolute;
		bottom: -30%;
		left: -30%;
		width: 600px;
		height: 600px;
		background: radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%);
		border-radius: 50%;
		animation: pulse 15s ease-in-out infinite;
		z-index: 0;
	}

	@keyframes float {
		0%, 100% {
			transform: translate(0, 0) rotate(0deg);
		}
		50% {
			transform: translate(30px, 30px) rotate(180deg);
		}
	}

	@keyframes pulse {
		0%, 100% {
			transform: scale(1);
			opacity: 0.5;
		}
		50% {
			transform: scale(1.2);
			opacity: 0.8;
		}
	}

	.auth-wrapper {
		width: 100%;
		max-width: 440px;
		position: relative;
		z-index: 1;
	}

	.auth-card {
		background: white;
		border-radius: 24px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05);
		padding: 40px;
		backdrop-filter: blur(10px);
		max-height: calc(100vh - 40px);
		overflow-y: auto;
		box-sizing: border-box;
	}

	.auth-header {
		text-align: center;
		margin-bottom: 32px;
	}

	.logo {
		width: 64px;
		height: 64px;
		margin: 0 auto 24px;
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		border-radius: 16px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: white;
		box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
	}

	.logo svg {
		width: 32px;
		height: 32px;
	}

	h1 {
		margin: 0 0 8px 0;
		color: #0f172a;
		font-size: 28px;
		font-weight: 700;
		letter-spacing: -0.5px;
	}

	.subtitle {
		margin: 0;
		color: #64748b;
		font-size: 15px;
		font-weight: 400;
	}

	.form-group {
		margin-bottom: 20px;
	}

	label {
		display: block;
		margin-bottom: 8px;
		color: #1e293b;
		font-weight: 600;
		font-size: 14px;
		letter-spacing: 0.2px;
	}

	.input-wrapper {
		position: relative;
		display: flex;
		align-items: center;
	}

	.input-wrapper svg {
		position: absolute;
		left: 16px;
		width: 20px;
		height: 20px;
		color: #94a3b8;
		pointer-events: none;
		z-index: 1;
	}

	.input-wrapper input {
		width: 100%;
		padding: 14px 16px 14px 48px;
		border: 1.5px solid #e2e8f0;
		border-radius: 12px;
		font-size: 15px;
		box-sizing: border-box;
		transition: all 0.2s;
		background: #ffffff;
		color: #0f172a;
		font-family: inherit;
	}

	.input-wrapper input::placeholder {
		color: #94a3b8;
	}

	.input-wrapper input:focus {
		outline: none;
		border-color: #6366f1;
		background: #ffffff;
		box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.08);
	}

	.input-wrapper input:disabled {
		background-color: #f1f5f9;
		cursor: not-allowed;
		opacity: 0.7;
	}

	.btn {
		width: 100%;
		padding: 14px 24px;
		border: none;
		border-radius: 12px;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		margin-top: 8px;
		font-family: inherit;
	}

	.btn-primary {
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		color: white;
		box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
	}

	.btn-primary:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
	}

	.btn-primary:active:not(:disabled) {
		transform: translateY(0);
	}

	.btn-primary svg {
		width: 18px;
		height: 18px;
	}

	.btn-primary .spinner {
		width: 20px;
		height: 20px;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}

	.btn:disabled {
		opacity: 0.7;
		cursor: not-allowed;
		transform: none;
	}

	.error-message {
		background: #fef2f2;
		color: #dc2626;
		padding: 14px 16px;
		border-radius: 12px;
		margin-bottom: 24px;
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 14px;
		font-weight: 500;
		border: 1px solid #fecaca;
	}

	.error-message svg {
		width: 20px;
		height: 20px;
		flex-shrink: 0;
	}

	.auth-footer {
		margin-top: 24px;
		text-align: center;
		padding-top: 20px;
		border-top: 1px solid #e2e8f0;
	}

	.auth-footer p {
		margin: 0;
		color: #64748b;
		font-size: 14px;
	}

	.auth-footer a {
		color: #6366f1;
		text-decoration: none;
		font-weight: 600;
		transition: color 0.2s;
	}

	.auth-footer a:hover {
		color: #8b5cf6;
		text-decoration: underline;
	}

	.toast-container {
		position: fixed;
		top: 24px;
		right: 24px;
		z-index: 2000;
	}
</style>

