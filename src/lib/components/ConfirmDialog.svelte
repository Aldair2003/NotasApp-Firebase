<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		title: string;
		message: string;
		confirmText?: string;
		cancelText?: string;
		onConfirm: () => void;
		onCancel: () => void;
	}

	let {
		title,
		message,
		confirmText = 'Confirmar',
		cancelText = 'Cancelar',
		onConfirm,
		onCancel
	}: Props = $props();

	let dialogElement: HTMLDivElement;

	function handleOverlayKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			onCancel();
		}
	}

	function handleDialogKeydown(event: KeyboardEvent) {
		event.stopPropagation();
	}

	onMount(() => {
		// Enfocar el diálogo para accesibilidad
		if (dialogElement) {
			dialogElement.focus();
		}
	});
</script>

<div
	class="overlay"
	role="button"
	tabindex="-1"
	onclick={onCancel}
	onkeydown={handleOverlayKeydown}
	aria-label="Cerrar diálogo"
>
	<div
		class="dialog"
		role="dialog"
		aria-modal="true"
		aria-labelledby="dialog-title"
		aria-describedby="dialog-message"
		tabindex="-1"
		onclick={(e) => e.stopPropagation()}
		onkeydown={handleDialogKeydown}
		bind:this={dialogElement}
	>
		<div class="dialog-header">
			<h3 id="dialog-title">{title}</h3>
		</div>
		<div class="dialog-body">
			<p id="dialog-message">{message}</p>
		</div>
		<div class="dialog-footer">
			<button class="btn btn-cancel" onclick={onCancel}>{cancelText}</button>
			<button class="btn btn-confirm" onclick={onConfirm}>{confirmText}</button>
		</div>
	</div>
</div>

<style>
	.overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		animation: fadeIn 0.2s ease-out;
		backdrop-filter: blur(4px);
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.dialog {
		background: white;
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
		max-width: 400px;
		width: 90%;
		animation: scaleIn 0.2s ease-out;
		overflow: hidden;
		outline: none;
	}

	@keyframes scaleIn {
		from {
			transform: scale(0.9);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	.dialog-header {
		padding: 24px 24px 16px;
		border-bottom: 1px solid #e5e7eb;
	}

	.dialog-header h3 {
		margin: 0;
		font-size: 20px;
		font-weight: 600;
		color: #111827;
	}

	.dialog-body {
		padding: 20px 24px;
	}

	.dialog-body p {
		margin: 0;
		color: #6b7280;
		line-height: 1.6;
		font-size: 15px;
	}

	.dialog-footer {
		padding: 16px 24px 24px;
		display: flex;
		gap: 12px;
		justify-content: flex-end;
	}

	.btn {
		padding: 10px 20px;
		border: none;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
	}

	.btn-cancel {
		background: #f3f4f6;
		color: #374151;
	}

	.btn-cancel:hover {
		background: #e5e7eb;
	}

	.btn-confirm {
		background: #ef4444;
		color: white;
	}

	.btn-confirm:hover {
		background: #dc2626;
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
	}
</style>

