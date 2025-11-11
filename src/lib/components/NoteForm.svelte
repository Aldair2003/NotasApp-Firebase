<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	interface Props {
		title?: string;
		content?: string;
		submitLabel?: string;
		onCancel?: (() => void) | undefined;
	}

	let {
		title = $bindable(''),
		content = $bindable(''),
		submitLabel = 'Guardar',
		onCancel = undefined
	}: Props = $props();

	const dispatch = createEventDispatcher<{
		save: void;
		update: void;
	}>();

	let error = $state('');

	function validate() {
		error = '';
		if (!title.trim()) {
			error = 'El título es requerido';
			return false;
		}
		if (!content.trim()) {
			error = 'El contenido es requerido';
			return false;
		}
		return true;
	}

	function handleSubmit() {
		if (validate()) {
			// Emitir evento save o update según corresponda
			dispatch('save');
		}
	}
</script>

<div class="note-form">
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

	<form onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
		<div class="form-group">
			<label for="title">Título</label>
			<input
				type="text"
				id="title"
				bind:value={title}
				placeholder="Escribe el título de tu nota"
				required
			/>
		</div>

		<div class="form-group">
			<label for="content">Contenido</label>
			<textarea
				id="content"
				bind:value={content}
				placeholder="Escribe el contenido de tu nota..."
				rows="6"
				required
			></textarea>
		</div>

		<div class="form-actions">
			<button type="submit" class="btn btn-primary">
				<span>{submitLabel}</span>
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<path d="M5 12h14M12 5l7 7-7 7"></path>
				</svg>
			</button>
			{#if onCancel}
				<button type="button" onclick={onCancel} class="btn btn-secondary">
					<span>Cancelar</span>
				</button>
			{/if}
		</div>
	</form>
</div>

<style>
	.note-form {
		width: 100%;
	}

	.form-group {
		margin-bottom: 24px;
	}

	label {
		display: block;
		margin-bottom: 8px;
		color: #1e293b;
		font-weight: 600;
		font-size: 14px;
		letter-spacing: 0.2px;
	}

	input,
	textarea {
		width: 100%;
		padding: 14px 16px;
		border: 1.5px solid #e2e8f0;
		border-radius: 12px;
		font-size: 15px;
		font-family: inherit;
		box-sizing: border-box;
		transition: all 0.2s;
		background: #ffffff;
		color: #0f172a;
	}

	input::placeholder,
	textarea::placeholder {
		color: #94a3b8;
	}

	input:focus,
	textarea:focus {
		outline: none;
		border-color: #6366f1;
		background: #ffffff;
		box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.08);
	}

	textarea {
		resize: vertical;
		min-height: 140px;
		line-height: 1.6;
	}

	.form-actions {
		display: flex;
		gap: 12px;
		margin-top: 28px;
	}

	.btn {
		padding: 12px 24px;
		border: none;
		border-radius: 10px;
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		font-family: inherit;
	}

	.btn-primary {
		background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
		color: white;
		box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
		flex: 1;
	}

	.btn-primary:hover {
		transform: translateY(-1px);
		box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
	}

	.btn-primary:active {
		transform: translateY(0);
	}

	.btn-primary svg {
		width: 18px;
		height: 18px;
	}

	.btn-secondary {
		background: #ffffff;
		color: #64748b;
		border: 1.5px solid #e2e8f0;
		flex: 1;
	}

	.btn-secondary:hover {
		background: #f8fafc;
		border-color: #cbd5e1;
		color: #475569;
		transform: translateY(-1px);
	}

	.btn-secondary:active {
		transform: translateY(0);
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
</style>

