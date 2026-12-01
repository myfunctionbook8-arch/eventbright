<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { toast } from '$lib/stores/toast';
	import { Query, ID } from 'appwrite';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Packages';

	let packages = $state<any[]>([]);
	let isSaving = $state(false);
	let isLoading = $state(true);

	let searchQuery = $state('');

	let filteredPackages = $derived(
		packages.filter((pkg) => {
			const q = searchQuery.toLowerCase();
			if (!q) return true;
			let v = { location: '', details: '' };
			try {
				v = JSON.parse(pkg.vendors || '{}');
			} catch (e) {}
			return (
				(pkg.title || '').toLowerCase().includes(q) ||
				(v.location || '').toLowerCase().includes(q) ||
				(v.details || '').toLowerCase().includes(q)
			);
		})
	);

	let showModal = $state(false);
	let modalMode = $state<'add' | 'edit'>('add');
	let currentPkgId = $state('');

	let formTitle = $state('');
	let formPrice = $state('');
	let formDetails = $state('');
	let formLocation = $state('');

	onMount(loadPackages);

	async function loadPackages() {
		isLoading = true;
		try {
			const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
				Query.equal('tierId', 'honeymoon')
			]);
			packages = res.documents;
		} catch (e) {
			console.error(e);
			toast.show('Failed to fetch packages.', 'error');
		} finally {
			isLoading = false;
		}
	}

	function openAddModal() {
		modalMode = 'add';
		currentPkgId = '';
		formTitle = '';
		formPrice = '';
		formDetails = '';
		formLocation = '';
		showModal = true;
	}

	function openEditModal(pkg: any) {
		modalMode = 'edit';
		currentPkgId = pkg.$id;
		formTitle = pkg.title || '';
		formPrice = pkg.price || '';

		let parsed = { details: '', location: '' };
		try {
			parsed = JSON.parse(pkg.vendors || '{}');
		} catch (e) {}

		formDetails = parsed.details || '';
		formLocation = parsed.location || '';
		showModal = true;
	}

	async function savePackage(e: Event) {
		e.preventDefault();
		isSaving = true;

		const payload = {
			tierId: 'honeymoon',
			title: formTitle,
			price: formPrice,
			vendors: JSON.stringify({
				details: formDetails,
				location: formLocation
			})
		};

		try {
			if (modalMode === 'add') {
				await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), payload);
				toast.show('Package added!', 'success');
			} else {
				await databases.updateDocument(DATABASE_ID, COLLECTION_ID, currentPkgId, payload);
				toast.show('Package updated!', 'success');
			}
			showModal = false;
			await loadPackages();
		} catch (e) {
			console.error(e);
			toast.show('Failed to save package', 'error');
		} finally {
			isSaving = false;
		}
	}

	async function deletePackage(id: string) {
		if (!confirm('Are you sure you want to delete this package?')) return;
		try {
			await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
			toast.show('Package deleted.', 'success');
			await loadPackages();
		} catch (e) {
			console.error(e);
			toast.show('Failed to delete package.', 'error');
		}
	}
</script>

<div class="admin-page">
	<div class="header-section">
		<div>
			<h1>Honeymoon Packages</h1>
			<p class="subtitle">Manage complimentary honeymoon packages and details.</p>
		</div>
		<button class="btn-primary add-btn" onclick={openAddModal}>+ ADD PACKAGE</button>
	</div>

	<div class="controls-panel" style="margin-bottom: 2rem;">
		<input
			type="text"
			placeholder="🔍 Search honeymoon packages by title or location..."
			bind:value={searchQuery}
			style="width: 100%; max-width: 500px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: rgba(255,255,255,0.03); color: var(--text-primary); font-family: var(--font-sans);"
		/>
	</div>

	<div class="packages-list">
		{#if isLoading}
			<p>Loading...</p>
		{:else if filteredPackages.length === 0}
			<p>No honeymoon packages found.</p>
		{:else}
			{#each filteredPackages as pkg}
				<div class="card">
					<h3>{pkg.title}</h3>
					<div class="pkg-info">
						<strong>Value:</strong>
						{pkg.price}<br />
						{#if pkg.vendors}
							{@const v = JSON.parse(pkg.vendors)}
							<strong>Location:</strong>
							{v.location}<br />
							<strong>Details:</strong>
							{v.details}
						{/if}
					</div>
					<div class="actions">
						<button class="btn-outline" onclick={() => openEditModal(pkg)}>Edit</button>
						<button class="btn-outline delete" onclick={() => deletePackage(pkg.$id)}>Delete</button
						>
					</div>
				</div>
			{/each}
		{/if}
	</div>

	{#if showModal}
		<div class="modal-overlay" data-lenis-prevent onclick={() => (showModal = false)}>
			<div class="modal-card" onclick={(e) => e.stopPropagation()}>
				<div class="modal-header">
					<h2>{modalMode === 'add' ? 'Add Package' : 'Edit Package'}</h2>
					<button class="close-modal" onclick={() => (showModal = false)}>&times;</button>
				</div>

				<form onsubmit={savePackage}>
					<div class="form-group">
						<label>Package Title *</label>
						<input
							type="text"
							bind:value={formTitle}
							placeholder="e.g. 3 Nights in Maldives"
							required
						/>
					</div>

					<div class="form-group">
						<label>Value / Price</label>
						<input type="text" bind:value={formPrice} placeholder="e.g. ₹1,50,000" />
					</div>

					<div class="form-group">
						<label>Location</label>
						<input type="text" bind:value={formLocation} placeholder="e.g. Maldives, Bali" />
					</div>

					<div class="form-group">
						<label>Details & Inclusions</label>
						<textarea
							bind:value={formDetails}
							placeholder="e.g. Flights, stay, meals included..."
							rows="4"
						></textarea>
					</div>

					<div class="modal-footer">
						<button type="button" class="btn-cancel" onclick={() => (showModal = false)}
							>Cancel</button
						>
						<button type="submit" class="btn-primary" disabled={isSaving}>
							{isSaving ? 'Saving...' : 'Save Package'}
						</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</div>

<style>
	.admin-page {
		max-width: 1000px;
		margin: 0 auto;
		font-family: var(--font-sans);
	}
	.header-section {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
	}
	h1 {
		margin: 0 0 0.5rem 0;
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-weight: normal;
		font-size: 2.5rem;
	}
	.subtitle {
		color: var(--text-secondary);
		margin: 0;
	}

	.packages-list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 2rem;
	}
	.card {
		background: var(--card-bg);
		padding: 2rem;
		border-radius: 8px;
		border: 1px solid var(--card-border);
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
		display: flex;
		flex-direction: column;
	}
	h3 {
		margin-bottom: 1rem;
		color: #000;
		font-family: var(--font-serif);
		font-size: 1.3rem;
	}
	.pkg-info {
		font-size: 0.9rem;
		color: var(--text-secondary);
		line-height: 1.6;
		margin-bottom: 1.5rem;
		flex-grow: 1;
	}
	.pkg-info strong {
		color: #000;
	}

	.actions {
		display: flex;
		gap: 1rem;
	}
	.btn-outline {
		background: transparent;
		border: 1px solid var(--accent-gold);
		color: var(--accent-gold);
		padding: 0.5rem 1rem;
		border-radius: 4px;
		cursor: pointer;
		flex: 1;
		transition: all 0.2s;
	}
	.btn-outline:hover {
		background: var(--accent-gold);
		color: #fff;
	}
	.btn-outline.delete {
		border-color: #e53935;
		color: #e53935;
	}
	.btn-outline.delete:hover {
		background: #e53935;
		color: #fff;
	}

	.btn-primary {
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		padding: 0.8rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
		transition: all 0.3s ease;
		box-shadow: 0 4px 15px var(--accent-glow);
	}
	.btn-primary:hover {
		background: var(--accent-gold-hover);
		transform: translateY(-2px);
	}

	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.8);
		display: block;
		z-index: 100;
		padding: 2rem 1rem;
		backdrop-filter: blur(5px);
		overflow-y: auto;
	}
	.modal-card {
		background: var(--card-bg);
		border: 1px solid var(--accent-gold);
		border-radius: 12px;
		width: 100%;
		max-width: 600px;
		margin: 2rem auto;
		padding: 3rem;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
	}
	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
		border-bottom: 1px solid var(--card-border);
		padding-bottom: 1rem;
	}
	.modal-header h2 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin: 0;
	}
	.close-modal {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		font-size: 2rem;
		cursor: pointer;
		line-height: 0.5;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
	}
	.form-group label {
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--text-secondary);
		letter-spacing: 1px;
	}
	.form-group input,
	.form-group textarea {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		padding: 0.8rem;
		border-radius: 4px;
		font-family: var(--font-sans);
		outline: none;
	}
	.form-group input:focus,
	.form-group textarea:focus {
		border-color: var(--accent-gold);
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 1rem;
		border-top: 1px solid var(--card-border);
		padding-top: 2rem;
		margin-top: 1rem;
	}
	.btn-cancel {
		background: transparent;
		border: 1px solid var(--card-border);
		color: var(--text-secondary);
		padding: 0.8rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
	}
	.btn-cancel:hover {
		border-color: var(--text-primary);
		color: var(--text-primary);
	}
</style>

