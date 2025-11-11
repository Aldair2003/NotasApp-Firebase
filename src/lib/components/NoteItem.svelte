<script lang="ts">
	interface Props {
		note: { id: string; title: string; content: string };
		onEdit: (id: string) => void;
		onDelete: (id: string) => void;
	}

	let { note, onEdit, onDelete }: Props = $props();
</script>

<div class="note-item">
	<div class="note-content">
		<h3>{note.title}</h3>
		<p>{note.content}</p>
	</div>
	<div class="note-actions">
		<button class="btn btn-edit" onclick={() => onEdit(note.id)}>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
				<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
			</svg>
			<span>Editar</span>
		</button>
		<button class="btn btn-delete" onclick={() => onDelete(note.id)}>
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<polyline points="3 6 5 6 21 6"></polyline>
				<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
			</svg>
			<span>Eliminar</span>
		</button>
	</div>
</div>

<style>
	.note-item {
		background: white;
		padding: 24px;
		border-radius: 12px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 20px;
		transition: all 0.2s;
		border: 1px solid #e2e8f0;
	}

	.note-item:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06);
		border-color: #cbd5e1;
	}

	.note-content {
		flex: 1;
		min-width: 0;
	}

	.note-content h3 {
		margin: 0 0 10px 0;
		color: #0f172a;
		font-size: 18px;
		font-weight: 700;
		line-height: 1.4;
		word-wrap: break-word;
		letter-spacing: -0.2px;
	}

	.note-content p {
		margin: 0;
		color: #475569;
		line-height: 1.6;
		white-space: pre-wrap;
		word-wrap: break-word;
		font-size: 15px;
	}

	.note-actions {
		display: flex;
		gap: 8px;
		flex-shrink: 0;
	}

	.btn {
		padding: 10px 16px;
		border: none;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		gap: 6px;
		font-family: inherit;
	}

	.btn svg {
		width: 16px;
		height: 16px;
	}

	.btn-edit {
		background: #ffffff;
		color: #6366f1;
		border: 1.5px solid #e2e8f0;
	}

	.btn-edit:hover {
		background: #f8fafc;
		border-color: #6366f1;
		color: #4f46e5;
		transform: translateY(-1px);
		box-shadow: 0 2px 8px rgba(99, 102, 241, 0.15);
	}

	.btn-edit:active {
		transform: translateY(0);
	}

	.btn-delete {
		background: #ffffff;
		color: #ef4444;
		border: 1.5px solid #e2e8f0;
	}

	.btn-delete:hover {
		background: #fef2f2;
		border-color: #fecaca;
		color: #dc2626;
		transform: translateY(-1px);
		box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
	}

	.btn-delete:active {
		transform: translateY(0);
	}
</style>

