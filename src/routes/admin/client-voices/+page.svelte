<script lang="ts">
	import { onMount } from 'svelte';
	import { ID, Query } from 'appwrite';
	import { MFB_DATABASE_ID, tablesDB } from '$lib/appwriteMfb';
	import { toast } from '$lib/stores/toast';

	const TABLE_ID = 'ClientVoices';
	let voices = $state<any[]>([]);
	let isLoading = $state(true);
	let isSaving = $state(false);
	let deletingId = $state<string | null>(null);
	let showForm = $state(false);
	let editingId = $state<string | null>(null);
	let name = $state('');
	let role = $state('');
	let quote = $state('');
	let avatar = $state('');
	let active = $state(true);
	let sortOrder = $state(0);

	onMount(loadVoices);

	async function loadVoices() {
		isLoading = true;
		try {
			const response = await fetch(
			`https://fra.cloud.appwrite.io/v1/tablesdb/${MFB_DATABASE_ID}/tables/${TABLE_ID}/rows`,
			{ headers: { 'X-Appwrite-Project': '6ad21b13002b66f94911' } }
			).then(async (res) => {
				if (!res.ok) throw new Error(`Appwrite returned ${res.status}`);
				return res.json();
			});
			voices = response.rows
				.map((row: any) => ({ $id: row.$id, ...(row.data || row) }))
				.sort((a: any, b: any) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
		} catch (error) {
			console.error(error);
			toast.show('Unable to load client voices from Appwrite.', 'error');
		} finally {
			isLoading = false;
		}
	}

	function resetForm() {
		editingId = null;
		name = '';
		role = '';
		quote = '';
		avatar = '';
		active = true;
		sortOrder = voices.length + 1;
	}

	function openAdd() {
		resetForm();
		showForm = true;
	}

	function openEdit(voice: any) {
		editingId = voice.$id;
		name = voice.name || '';
		role = voice.role || '';
		quote = voice.quote || '';
		avatar = voice.avatar || '';
		active = voice.active !== false;
		sortOrder = Number(voice.sortOrder || 0);
		showForm = true;
	}

	async function saveVoice(event: SubmitEvent) {
		event.preventDefault();
		if (!name.trim() || !quote.trim()) {
			toast.show('Name and quote are required.', 'error');
			return;
		}

		isSaving = true;
		const data = {
			name: name.trim(),
			role: role.trim(),
			quote: quote.trim(),
			avatar: (avatar.trim() || name.slice(0, 2)).toUpperCase(),
			active,
			sortOrder: Number(sortOrder) || 0
		};

		try {
			if (editingId) {
				await tablesDB.updateRow({
					databaseId: MFB_DATABASE_ID,
					tableId: TABLE_ID,
					rowId: editingId,
					data
				});
				toast.show('Client voice updated.', 'success');
			} else {
				await tablesDB.createRow({
					databaseId: MFB_DATABASE_ID,
					tableId: TABLE_ID,
					rowId: ID.unique(),
					data
				});
				toast.show('Client voice added.', 'success');
			}
			showForm = false;
			await loadVoices();
		} catch (error) {
			console.error(error);
			toast.show('Unable to save this client voice.', 'error');
		} finally {
			isSaving = false;
		}
	}

	async function deleteVoice(voice: any) {
		if (!voice.$id || !confirm(`Delete the client voice from ${voice.name}?`)) return;
		deletingId = voice.$id;
		try {
			await tablesDB.deleteRow({
				databaseId: MFB_DATABASE_ID,
				tableId: TABLE_ID,
				rowId: voice.$id
			});
			toast.show('Client voice deleted.', 'success');
			await loadVoices();
		} catch (error) {
			console.error(error);
			toast.show('Unable to delete this client voice.', 'error');
		} finally {
			deletingId = null;
		}
	}
</script>

<div class="page">
	<header class="page-header">
		<div>
			<p class="eyebrow">Website content</p>
			<h1>Client Voices</h1>
			<p>Manage the testimonials displayed on the home page.</p>
		</div>
		<button class="primary" onclick={openAdd}>+ Add client voice</button>
	</header>

	{#if isLoading}
		<p class="status">Loading client voices…</p>
	{:else if voices.length === 0}
		<div class="empty"><p>No client voices have been added yet.</p><button class="primary" onclick={openAdd}>Add the first voice</button></div>
	{:else}
		<div class="voice-list">
			{#each voices as voice}
				<article class:inactive={!voice.active} class="voice-card">
					<div class="avatar">{voice.avatar || voice.name.slice(0, 2)}</div>
					<div class="voice-content">
						<div class="voice-top"><div><h2>{voice.name}</h2><p>{voice.role || 'Client'}</p></div><span>{voice.active ? 'Live' : 'Hidden'}</span></div>
						<blockquote>“{voice.quote}”</blockquote>
					</div>
					<div class="voice-actions"><button class="edit" onclick={() => openEdit(voice)}>Edit</button><button class="delete" disabled={deletingId === voice.$id} onclick={() => deleteVoice(voice)}>{deletingId === voice.$id ? 'Deleting…' : 'Delete'}</button></div>
				</article>
			{/each}
		</div>
	{/if}
</div>

{#if showForm}
	<div class="backdrop" role="presentation" onclick={() => !isSaving && (showForm = false)}></div>
	<section class="modal" aria-modal="true" role="dialog" aria-label="Client voice editor">
		<header><h2>{editingId ? 'Edit client voice' : 'Add client voice'}</h2><button class="close" aria-label="Close" onclick={() => (showForm = false)}>×</button></header>
		<form onsubmit={saveVoice}>
			<label>Name<input bind:value={name} required placeholder="Client name" /></label>
			<label>Role or company<input bind:value={role} placeholder="e.g. Creative Director" /></label>
			<label>Quote<textarea bind:value={quote} required rows="5" placeholder="Client testimonial"></textarea></label>
			<div class="row"><label>Initials<input bind:value={avatar} maxlength="12" placeholder="e.g. RA" /></label><label>Display order<input bind:value={sortOrder} type="number" min="0" /></label></div>
			<label class="checkbox"><input type="checkbox" bind:checked={active} /> Show this voice on the website</label>
			<div class="form-actions"><button type="button" class="secondary" onclick={() => (showForm = false)}>Cancel</button><button class="primary" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save client voice'}</button></div>
		</form>
	</section>
{/if}

<style>
	.page { max-width: 1100px; }
	.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 2rem; margin-bottom: 2rem; }
	.eyebrow { color: var(--accent-gold); letter-spacing: .12em; font-size: .75rem; font-weight: 700; margin: 0 0 .4rem; text-transform: uppercase; }
	h1 { margin: 0; font-family: var(--font-serif); font-size: 2.4rem; }
	.page-header p:not(.eyebrow) { color: var(--text-secondary); margin: .5rem 0 0; }
	.primary, .secondary, .edit { border-radius: 4px; cursor: pointer; font: inherit; font-weight: 700; padding: .75rem 1rem; }
	.primary { background: var(--accent-gradient); border: 0; color: white; }
	.primary:disabled { cursor: wait; opacity: .7; }
	.secondary, .edit { background: transparent; border: 1px solid var(--card-border); color: var(--text-primary); }
	.voice-actions { display: flex; gap: .5rem; flex-shrink: 0; }
	.delete { background: transparent; border: 1px solid #c94b4b; border-radius: 4px; color: #c94b4b; cursor: pointer; font: inherit; font-weight: 700; padding: .75rem 1rem; }
	.delete:disabled { cursor: wait; opacity: .6; }
	.status, .empty { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; padding: 2rem; color: var(--text-secondary); }
	.empty { text-align: center; }
	.voice-list { display: grid; gap: 1rem; }
	.voice-card { align-items: flex-start; background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; display: flex; gap: 1rem; padding: 1.25rem; }
	.voice-card.inactive { opacity: .58; }
	.avatar { align-items: center; background: rgba(212,175,55,.12); border: 1px solid var(--accent-gold); border-radius: 50%; color: var(--accent-gold); display: flex; flex: 0 0 48px; font-weight: 700; height: 48px; justify-content: center; }
	.voice-content { flex: 1; }
	.voice-top { align-items: flex-start; display: flex; justify-content: space-between; gap: 1rem; }
	.voice-top h2 { font-size: 1rem; margin: 0; }
	.voice-top p, blockquote { color: var(--text-secondary); margin: .25rem 0 0; }
	.voice-top span { border: 1px solid var(--accent-gold); border-radius: 999px; color: var(--accent-gold); font-size: .75rem; padding: .2rem .55rem; }
	blockquote { font-style: italic; line-height: 1.6; }
	.backdrop { background: rgba(0,0,0,.55); inset: 0; position: fixed; z-index: 10000; }
	.modal { background: var(--card-bg); border: 1px solid var(--accent-gold); border-radius: 8px; left: 50%; max-height: 90vh; max-width: 620px; overflow: auto; padding: 1.5rem; position: fixed; top: 50%; transform: translate(-50%, -50%); width: calc(100% - 2rem); z-index: 10001; }
	.modal header { align-items: center; display: flex; justify-content: space-between; }
	.modal h2 { font-family: var(--font-serif); margin: 0; }
	.close { background: transparent; border: 0; color: var(--text-primary); cursor: pointer; font-size: 2rem; }
	form { display: grid; gap: 1rem; margin-top: 1.25rem; }
	label { color: var(--text-secondary); display: grid; font-size: .85rem; font-weight: 700; gap: .4rem; }
	input, textarea { background: rgba(255,255,255,.04); border: 1px solid var(--card-border); border-radius: 4px; color: var(--text-primary); font: inherit; padding: .7rem; }
	.row { display: grid; gap: 1rem; grid-template-columns: 1fr 1fr; }
	.checkbox { align-items: center; display: flex; font-weight: 500; }
	.checkbox input { accent-color: var(--accent-gold); }
	.form-actions { display: flex; gap: .75rem; justify-content: flex-end; margin-top: .5rem; }
	@media (max-width: 700px) { .page-header { align-items: stretch; flex-direction: column; } .voice-card { flex-wrap: wrap; } .edit { width: 100%; } }
</style>

