<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { ID, Query } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'EssentialServices';

	let services = $state<any[]>([]);
	let isLoading = $state(true);
	let isSaving = $state(false);

	let showModal = $state(false);
	let modalMode = $state<'add' | 'edit'>('add');
	let currentServiceId = $state('');

	// Form Fields
	let formName = $state('');
	let formPrice = $state(0);
	let formBasePackage = $state<string[]>([]);
	let formPrices = $state({ budget: '', standard: '', semipremium: '', premium: '', luxury: '' });

	let searchQuery = $state('');

	let processedServices = $derived.by(() => {
		let result = [...services];
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			result = result.filter((s) => (s.name || '').toLowerCase().includes(q));
		}
		return result.sort((a, b) => a.name.localeCompare(b.name));
	});

	onMount(loadServices);

	async function loadServices() {
		isLoading = true;
		try {
			const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [Query.limit(100)]);
			services = res.documents;
		} catch (e) {
			console.error(e);
			toast.show('Failed to fetch services.', 'error');
		} finally {
			isLoading = false;
		}
	}

	function openAddModal() {
		modalMode = 'add';
		currentServiceId = '';
		formName = '';
		formPrice = 0;
		formBasePackage = [];
		showModal = true;
	}

	function openEditModal(service: any) {
		modalMode = 'edit';
		currentServiceId = service.$id;
		formName = service.name || '';
		formPrice = service.price || 0;
		formPrices = { budget: '', standard: '', semipremium: '', premium: '', luxury: '' };
		formBasePackage = [];

		if (service.basePackage && service.basePackage.startsWith('{')) {
			try {
				let p = JSON.parse(service.basePackage);
				formBasePackage = p.tiers || [];
				if (p.pricing) formPrices = { ...formPrices, ...p.pricing };
			} catch(e) {}
		} else if (service.basePackage) {
			formBasePackage = service.basePackage.split(',').map((s: string) => s.trim());
		}
		
		showModal = true;
	}

	async function saveService(e: Event) {
		e.preventDefault();
		if (!formName) {
			toast.show('Service Name is required.', 'error');
			return;
		}

		isSaving = true;

		let finalPrices: Record<string, any> = {};
		for (const [k, v] of Object.entries(formPrices)) {
			if (v !== '' && v !== null) finalPrices[k] = Number(v);
		}

		const payload = {
			name: formName,
			price: Number(formPrice),
			basePackage: JSON.stringify({ tiers: formBasePackage, pricing: finalPrices })
		};

		try {
			if (modalMode === 'add') {
				await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), payload);
				toast.show('Service added successfully!', 'success');
			} else {
				await databases.updateDocument(DATABASE_ID, COLLECTION_ID, currentServiceId, payload);
				toast.show('Service updated successfully!', 'success');
			}
			showModal = false;
			await loadServices();
		} catch (e) {
			console.error(e);
			toast.show('Failed to save service.', 'error');
		} finally {
			isSaving = false;
		}
	}

	async function deleteService(id: string) {
		if (!confirm('Are you sure you want to permanently delete this service?')) return;
		try {
			await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
			toast.show('Service deleted.', 'success');
			await loadServices();
		} catch (e) {
			console.error(e);
			toast.show('Failed to delete service.', 'error');
		}
	}
</script>

<div class="admin-services-page">
	<div class="header-section">
		<div>
			<h1>Essential Services</h1>
			<p class="subtitle">
				Manage AI Planner services, default pricing, and budget tier availability.
			</p>
		</div>
		<button class="btn-primary add-btn" onclick={openAddModal}>+ ADD NEW SERVICE</button>
	</div>

	<div class="controls-panel" style="margin-bottom: 2rem;">
		<input
			type="text"
			placeholder="🔍 Search services by name..."
			bind:value={searchQuery}
			style="width: 100%; max-width: 500px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: rgba(255,255,255,0.03); color: var(--text-primary); font-family: var(--font-sans);"
		/>
	</div>

	<div class="card table-card">
		{#if isLoading}
			<div class="loading">Loading services...</div>
		{:else if processedServices.length === 0}
			<div class="empty-state">No services found.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Service Name</th>
							<th>Base Price</th>
							<th style="text-align: right;">Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each processedServices as service}
							<tr>
								<td>
									<strong class="service-name-txt">{service.name}</strong>
								</td>
								<td class="price-txt">₹{(service.price || 0).toLocaleString('en-IN')}</td>

								<td style="text-align: right;">
									<div class="actions-group">
										<button class="edit-btn" onclick={() => openEditModal(service)}>✏️ Edit</button>
										<button class="delete-btn" onclick={() => deleteService(service.$id)}
											>🗑️ Delete</button
										>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>

	<!-- Modal -->
	{#if showModal}
		<div class="modal-overlay" data-lenis-prevent onclick={() => (showModal = false)}>
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="modal-card" onclick={(e) => e.stopPropagation()}>
				<div class="modal-header">
					<h2>{modalMode === 'add' ? 'Add New Service' : 'Edit Service'}</h2>
					<button class="close-modal" onclick={() => (showModal = false)}>&times;</button>
				</div>

				<form onsubmit={saveService}>
					<div class="form-grid">
						<div class="form-group span-2">
							<label>Service Name *</label>
							<input
								type="text"
								bind:value={formName}
								placeholder="e.g. Catering, Photography"
								required
							/>
						</div>

						<div class="form-group span-2">
							<label>Available In Tiers</label>
							<div class="checkbox-group">
								{#each ['budget', 'standard', 'semi-premium', 'premium', 'luxury'] as tier}
									<label class="checkbox-label">
										<input type="checkbox" bind:group={formBasePackage} value={tier} />
										<span style="text-transform: capitalize;">{tier}</span>
									</label>
								{/each}
							</div>
						</div>

						<div class="form-group span-2">
							<label>Base Price Estimate (₹) - Fallback</label>
							<input type="number" bind:value={formPrice} placeholder="e.g. 15000" />
						</div>

						<div class="form-group span-2" style="margin-top: 1rem;">
							<label>Tier-Specific Pricing Estimate (₹)</label>
							<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
								<div>
									<label style="font-size: 0.65rem; display: block; margin-bottom: 0.25rem;">Budget Tier</label>
									<input type="number" bind:value={formPrices.budget} placeholder="e.g. 10000" />
								</div>
								<div>
									<label style="font-size: 0.65rem; display: block; margin-bottom: 0.25rem;">Standard Tier</label>
									<input type="number" bind:value={formPrices.standard} placeholder="e.g. 15000" />
								</div>
								<div>
									<label style="font-size: 0.65rem; display: block; margin-bottom: 0.25rem;">Semi-Premium</label>
									<input type="number" bind:value={formPrices.semipremium} placeholder="e.g. 20000" />
								</div>
								<div>
									<label style="font-size: 0.65rem; display: block; margin-bottom: 0.25rem;">Premium Tier</label>
									<input type="number" bind:value={formPrices.premium} placeholder="e.g. 30000" />
								</div>
								<div>
									<label style="font-size: 0.65rem; display: block; margin-bottom: 0.25rem;">Luxury Tier</label>
									<input type="number" bind:value={formPrices.luxury} placeholder="e.g. 50000" />
								</div>
							</div>
						</div>

					</div>

					<div class="modal-footer">
						<button type="button" class="btn-cancel" onclick={() => (showModal = false)}
							>Cancel</button
						>
						<button type="submit" class="btn-primary" disabled={isSaving}>
							{isSaving ? 'Saving...' : 'Save Service'}
						</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</div>

<style>
	.admin-services-page {
		max-width: 1000px;
		margin: 0 auto;
		font-family: var(--font-sans);
		color: var(--text-primary);
	}

	.header-section {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
	}
	.header-section h1 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-weight: normal;
		font-size: 2.5rem;
		margin: 0 0 0.5rem 0;
	}
	.subtitle {
		color: var(--text-secondary);
		margin: 0;
	}

	.add-btn {
		padding: 0.8rem 1.5rem;
		font-weight: bold;
		letter-spacing: 1px;
		font-size: 0.85rem;
	}

	/* Card and Tables */
	.card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 2rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
	}
	.table-card {
		padding: 0;
		overflow: hidden;
	}

	.loading,
	.empty-state {
		text-align: center;
		color: var(--text-secondary);
		padding: 4rem 0;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
	}
	th {
		padding: 1.2rem 1.5rem;
		border-bottom: 1px solid var(--accent-gold);
		color: var(--text-secondary);
		font-weight: normal;
		text-transform: uppercase;
		font-size: 0.8rem;
		letter-spacing: 1px;
	}
	td {
		padding: 1.2rem 1.5rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
		vertical-align: middle;
	}

	.service-name-txt {
		color: var(--accent-gold);
		font-size: 1.1rem;
	}

	.price-txt {
		font-family: var(--font-mono);
		color: var(--text-primary);
	}

	.tiers-group {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.tier-badge {
		padding: 0.2rem 0.6rem;
		border-radius: 4px;
		font-size: 0.75rem;
		font-weight: bold;
		text-transform: capitalize;
		background: rgba(255, 255, 255, 0.05);
	}
	.tier-badge.budget {
		color: #4caf50;
		background: rgba(76, 175, 80, 0.1);
	}
	.tier-badge.standard {
		color: #2196f3;
		background: rgba(33, 150, 243, 0.1);
	}
	.tier-badge.semi-premium {
		color: #9c27b0;
		background: rgba(156, 39, 176, 0.1);
	}
	.tier-badge.premium {
		color: #ff9800;
		background: rgba(255, 152, 0, 0.1);
	}
	.tier-badge.luxury {
		color: #d4af37;
		background: rgba(212, 175, 55, 0.1);
	}
	.tier-badge.none {
		color: #9e9e9e;
	}

	.actions-group {
		display: flex;
		gap: 0.8rem;
		justify-content: flex-end;
	}
	.edit-btn,
	.delete-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		font-size: 0.85rem;
		transition: color 0.3s ease;
	}
	.edit-btn:hover {
		color: var(--accent-gold);
	}
	.delete-btn:hover {
		color: #e53935;
	}

	/* Modal Styles */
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
		font-weight: normal;
	}
	.close-modal {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		font-size: 2rem;
		cursor: pointer;
		line-height: 0.5;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1.5rem;
		margin-bottom: 2.5rem;
	}
	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.form-group label {
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--text-secondary);
		letter-spacing: 1px;
	}
	.form-group input {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		padding: 0.8rem;
		border-radius: 4px;
		font-family: var(--font-sans);
		outline: none;
	}
	.form-group input:focus {
		border-color: var(--accent-gold);
	}

	.checkbox-group {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		margin-top: 0.5rem;
	}
	.checkbox-label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--text-primary);
		font-size: 0.9rem;
		cursor: pointer;
	}

	.modal-footer {
		display: flex;
		justify-content: flex-end;
		gap: 1rem;
		border-top: 1px solid var(--card-border);
		padding-top: 2rem;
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

	.btn-primary {
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		padding: 0.8rem 1.5rem;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
		box-shadow: 0 4px 15px var(--accent-glow);
	}
	.btn-primary:hover {
		background: var(--accent-gold-hover);
		transform: translateY(-2px);
	}
	.btn-primary:disabled {
		opacity: 0.5;
		cursor: not-allowed;
		transform: none;
	}
</style>

