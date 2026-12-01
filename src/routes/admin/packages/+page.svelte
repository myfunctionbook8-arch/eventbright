<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { toast } from '$lib/stores/toast';
	import { Query, ID } from 'appwrite';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Packages';

	let packages = $state<any[]>([]);
	let isLoading = $state(true);
	let isSaving = $state(false);

	let searchQuery = $state('');
	let filterStatus = $state('All');
	let sortBy = $state('price_asc');

	let filteredPackages = $derived(
		packages
			.filter((pkg) => {
				const q = searchQuery.toLowerCase();
				const matchesSearch =
					q === '' ||
					(pkg.title || '').toLowerCase().includes(q) ||
					(pkg.price || '').toLowerCase().includes(q);

				const status = getStatus(pkg);
				const matchesStatus = filterStatus === 'All' || status === filterStatus;

				return matchesSearch && matchesStatus;
			})
			.sort((a, b) => {
				if (sortBy === 'price_asc') return (a.price || '').localeCompare(b.price || '');
				if (sortBy === 'price_desc') return (b.price || '').localeCompare(a.price || '');
				if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
				return 0;
			})
	);

	let showModal = $state(false);
	let modalMode = $state<'add' | 'edit'>('add');
	let currentPkgId = $state('');

	// Form Fields
	let formTitle = $state('');
	let formTierId = $state('');
	let formPrice = $state('');
	let formDescription = $state('');
	let formImage = $state('');
	let formStatus = $state('Active');
	let formVariations = $state<{ title: string; description: string; price: string; tag?: string }[]>([]);

	onMount(loadPackages);

	async function loadPackages() {
		isLoading = true;
		try {
			const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [Query.limit(100)]);
			// Filter out honeymoon packages as they are managed separately
			packages = res.documents.filter((p) => p.tierId !== 'honeymoon');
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
		formTierId = 'Tier 1';
		formPrice = '';
		formDescription = '';
		formImage =
			'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop';
		formStatus = 'Active';
		formVariations = [];
		showModal = true;
	}

	function openEditModal(pkg: any) {
		modalMode = 'edit';
		currentPkgId = pkg.$id;
		formTitle = pkg.title || '';
		formTierId = pkg.tierId || '';
		formPrice = pkg.price || '';

		let v: any = { description: '', image: '', status: 'Active', variations: [] };
		try {
			v = JSON.parse(pkg.vendors || '{}');
		} catch (e) {}

		formDescription = v.description || '';
		formImage =
			v.image ||
			'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=2098&auto=format&fit=crop';
		formStatus = v.status || 'Active';
		formVariations = v.variations || [];

		showModal = true;
	}

	async function savePackage(e: Event) {
		e.preventDefault();
		isSaving = true;

		const payload = {
			tierId: formTierId,
			title: formTitle,
			price: formPrice.toString(),
			vendors: JSON.stringify({
				description: formDescription,
				image: formImage,
				status: formStatus,
				variations: formVariations
			})
		};

		try {
			if (modalMode === 'add') {
				await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), payload);
				toast.show('Package created!', 'success');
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

	async function toggleStatus(pkg: any) {
		let v = { status: 'Active' };
		try {
			v = JSON.parse(pkg.vendors || '{}');
		} catch (e) {}

		const newStatus = v.status === 'Active' ? 'Inactive' : 'Active';
		v.status = newStatus;

		try {
			await databases.updateDocument(DATABASE_ID, COLLECTION_ID, pkg.$id, {
				vendors: JSON.stringify(v)
			});
			toast.show(`Package set to ${newStatus}`, 'success');
			await loadPackages();
		} catch (e) {
			console.error(e);
			toast.show('Failed to update status.', 'error');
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

	function getStatus(pkg: any) {
		try {
			return JSON.parse(pkg.vendors || '{}').status || 'Active';
		} catch (e) {
			return 'Active';
		}
	}
</script>

<div class="admin-page">
	<div class="header-section">
		<div>
			<h1>Manage Instant Packages</h1>
			<p class="subtitle">Add, edit, enable/disable packages, and update included services.</p>
		</div>
		<button class="btn-primary add-btn" onclick={openAddModal}>+ ADD NEW PACKAGE</button>
	</div>

	<div
		class="controls-panel"
		style="display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap;"
	>
		<input
			type="text"
			placeholder="🔍 Search packages by title or price..."
			bind:value={searchQuery}
			style="flex: 2; min-width: 250px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: rgba(255,255,255,0.03); color: var(--text-primary); font-family: var(--font-sans);"
		/>
		<select
			bind:value={filterStatus}
			style="flex: 1; min-width: 150px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: var(--card-bg); color: var(--text-primary); font-family: var(--font-sans); cursor: pointer;"
		>
			<option value="All">All Statuses</option>
			<option value="Active">Active</option>
			<option value="Inactive">Inactive</option>
		</select>
		<select
			bind:value={sortBy}
			style="flex: 1; min-width: 150px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: var(--card-bg); color: var(--text-primary); font-family: var(--font-sans); cursor: pointer;"
		>
			<option value="price_asc">Sort: Price (Low to High)</option>
			<option value="price_desc">Sort: Price (High to Low)</option>
			<option value="title">Sort: Title (A-Z)</option>
		</select>
	</div>

	<div class="card table-card">
		{#if isLoading}
			<div class="loading">Loading packages...</div>
		{:else if filteredPackages.length === 0}
			<div class="empty-state">No packages found matching your criteria.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Package Title</th>
							<th>Price Range</th>
							<th>Status</th>
							<th style="text-align: right;">Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each filteredPackages as pkg}
							{@const status = getStatus(pkg)}
							<tr class={status === 'Inactive' ? 'row-inactive' : ''}>
								<td><strong>{pkg.title}</strong></td>
								<td>{pkg.price}</td>
								<td>
									<button
										class="status-btn {status === 'Inactive' ? 'inactive' : 'active'}"
										onclick={() => toggleStatus(pkg)}
									>
										{status}
									</button>
								</td>
								<td style="text-align: right;">
									<div class="actions-group">
										<button class="edit-btn" onclick={() => openEditModal(pkg)}>✏️ Edit</button>
										<button class="delete-btn" onclick={() => deletePackage(pkg.$id)}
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
			<div class="modal-card" onclick={(e) => e.stopPropagation()}>
				<div class="modal-header">
					<h2>{modalMode === 'add' ? 'Add New Package' : 'Edit Package'}</h2>
					<button class="close-modal" onclick={() => (showModal = false)}>&times;</button>
				</div>

				<form onsubmit={savePackage}>
					<div class="form-grid">
						<div class="form-group span-2">
							<label>Package Title *</label>
							<input
								type="text"
								bind:value={formTitle}
								placeholder="e.g. Signature Wedding"
								required
							/>
						</div>

						<div class="form-group">
							<label>Package Tier *</label>
							<select bind:value={formTierId}>
								<option value="Tier 1">Tier 1</option>
								<option value="Tier 2">Tier 2</option>
								<option value="Tier 3">Tier 3</option>
								<option value="Tier 4">Tier 4</option>
								<option value="Tier 5">Tier 5</option>
								<option value="Luxury">Luxury</option>
							</select>
						</div>

						<div class="form-group">
							<label>Price Range *</label>
							<input type="text" bind:value={formPrice} placeholder="e.g. ₹5.5 Lakhs" required />
						</div>

						<div class="form-group">
							<label>Status</label>
							<select bind:value={formStatus}>
								<option value="Active">Active</option>
								<option value="Inactive">Inactive</option>
							</select>
						</div>

						<div class="form-group span-2">
							<label>Package Image URL</label>
							<input
								type="text"
								bind:value={formImage}
								placeholder="e.g. https://images.unsplash.com/..."
							/>
						</div>

						<div class="form-group span-2">
							<label>Package Description & Details *</label>
							<textarea
								bind:value={formDescription}
								placeholder="Enter the full, detailed description of the package and everything included..."
								rows="10"
								required
							></textarea>
						</div>

						<div class="form-group span-2">
							<div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--card-border); padding-bottom: 0.5rem; margin-top: 1rem; margin-bottom: 1rem;">
								<label style="margin: 0; font-size: 1rem; color: var(--accent-gold);">Package Options / Variations</label>
								<button type="button" class="btn-outline" style="padding: 0.4rem 1rem; font-size: 0.75rem; border-radius: 4px;" onclick={() => formVariations = [...formVariations, { title: '', description: '', price: '' }]}>+ ADD OPTION</button>
							</div>

							{#each formVariations as variation, i}
								<div style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--card-border); border-radius: 6px; padding: 1.5rem; margin-bottom: 1rem; position: relative;">
									<button type="button" onclick={() => formVariations = formVariations.filter((_, idx) => idx !== i)} style="position: absolute; top: 1rem; right: 1rem; background: transparent; border: none; color: #e53935; cursor: pointer; font-size: 1.5rem; line-height: 1;">&times;</button>
									<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; width: calc(100% - 30px);">
										<div class="form-group">
											<label>Option Title</label>
											<input type="text" bind:value={variation.title} placeholder="e.g. Package 1" />
										</div>
										<div class="form-group">
											<label>Option Tag / Category</label>
											<select bind:value={variation.tag}>
												<option value="">Select Tag (Optional)</option>
												<option value="Full Package">Full Package</option>
												<option value="DJ Package">DJ Package</option>
												<option value="Food Package">Food Package</option>
												<option value="Decor Package">Decor Package</option>
												<option value="Photography Package">Photography Package</option>
											</select>
										</div>
									</div>
									<div class="form-group" style="margin-bottom: 1rem; width: calc(100% - 30px);">
										<label>Option Price</label>
										<input type="text" bind:value={variation.price} placeholder="e.g. ₹ 1,50,000" />
									</div>
									<div class="form-group" style="width: calc(100% - 30px);">
										<label>Option Details</label>
										<textarea bind:value={variation.description} placeholder="Included items..." rows="4"></textarea>
									</div>
								</div>
							{/each}
							{#if formVariations.length === 0}
								<p style="color: var(--text-secondary); font-size: 0.85rem; font-style: italic;">No variations added. Click '+ ADD OPTION' to create sub-packages.</p>
							{/if}
						</div>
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
		color: var(--text-primary);
	}
	.header-section {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
	}
	h1 {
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

	.card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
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
	.row-inactive {
		opacity: 0.6;
	}

	.status-btn {
		border: none;
		padding: 0.3rem 0.8rem;
		border-radius: 20px;
		font-size: 0.75rem;
		font-weight: bold;
		cursor: pointer;
		text-transform: uppercase;
	}
	.status-btn.active {
		background: rgba(46, 125, 50, 0.2);
		color: #4caf50;
		border: 1px solid #4caf50;
	}
	.status-btn.inactive {
		background: rgba(198, 40, 40, 0.2);
		color: #e53935;
		border: 1px solid #e53935;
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
		max-width: 800px;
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
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-bottom: 2.5rem;
	}
	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.form-group.span-2 {
		grid-column: span 2;
	}
	.form-group label {
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--text-secondary);
		letter-spacing: 1px;
	}
	.form-group input,
	.form-group textarea,
	.form-group select {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		padding: 0.8rem;
		border-radius: 4px;
		font-family: var(--font-sans);
		outline: none;
	}
	.form-group input:focus,
	.form-group textarea:focus,
	.form-group select:focus {
		border-color: var(--accent-gold);
	}

	.section-title {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin-top: 1rem;
		border-bottom: 1px solid var(--card-border);
		padding-bottom: 0.5rem;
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

