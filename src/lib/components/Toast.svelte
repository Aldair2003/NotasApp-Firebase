<script lang="ts">
	interface Props {
		message: string;
		type: 'success' | 'error' | 'info';
		duration?: number;
		onClose: () => void;
	}

	let { message, type, duration = 3000, onClose }: Props = $props();

	$effect(() => {
		const timer = setTimeout(() => {
			onClose();
		}, duration);

		return () => clearTimeout(timer);
	});
</script>

<div class="toast toast-{type}" role="alert">
	<div class="toast-icon">
		{#if type === 'success'}
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M20 6L9 17l-5-5" />
			</svg>
		{:else if type === 'error'}
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M18 6L6 18M6 6l12 12" />
			</svg>
		{:else}
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<circle cx="12" cy="12" r="10" />
				<path d="M12 16v-4M12 8h.01" />
			</svg>
		{/if}
	</div>
	<div class="toast-message">{message}</div>
	<button class="toast-close" onclick={onClose} aria-label="Cerrar">
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
			<path d="M18 6L6 18M6 6l12 12" />
		</svg>
	</button>
</div>

<style>
	.toast {
		display: flex;
		align-items: center;
		gap: 12px;
		background: white;
		padding: 16px 20px;
		border-radius: 12px;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
		min-width: 300px;
		max-width: 400px;
		animation: slideIn 0.3s ease-out;
		position: relative;
	}

	@keyframes slideIn {
		from {
			transform: translateX(100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}

	.toast-icon {
		flex-shrink: 0;
		width: 24px;
		height: 24px;
	}

	.toast-icon svg {
		width: 100%;
		height: 100%;
	}

	.toast-message {
		flex: 1;
		font-size: 14px;
		font-weight: 500;
		color: #333;
	}

	.toast-close {
		flex-shrink: 0;
		background: none;
		border: none;
		cursor: pointer;
		padding: 4px;
		color: #999;
		transition: color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.toast-close:hover {
		color: #333;
	}

	.toast-close svg {
		width: 18px;
		height: 18px;
	}

	.toast-success {
		border-left: 4px solid #10b981;
	}

	.toast-success .toast-icon {
		color: #10b981;
	}

	.toast-error {
		border-left: 4px solid #ef4444;
	}

	.toast-error .toast-icon {
		color: #ef4444;
	}

	.toast-info {
		border-left: 4px solid #3b82f6;
	}

	.toast-info .toast-icon {
		color: #3b82f6;
	}
</style>

