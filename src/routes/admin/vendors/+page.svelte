<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { ID, Query } from 'appwrite';
	import mockVendors from '$lib/vendors.json';

	// IMPORTANT: You need to create a Database and a Collection in your Appwrite console.
	// Then replace these IDs with your actual Database ID and Collection ID.
	// Current Appwrite TablesDB project. The previous collection belonged to the
	// retired Appwrite project and always produced a misleading "Failed to fetch".
	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = '6a2972fe00315904ddee';

	let vendors = $state<any[]>([]);
	let isLoading = $state(true);
	let isSaving = $state(false);

	let showModal = $state(false);
	let editMode = $state(false);
	let currentVendorId = $state<string | null>(null);

	let showStatusModal = $state(false);
	let statusMessage = $state('');

	let showDeleteModal = $state(false);
	let vendorToDelete = $state<string | null>(null);

	let filterCategory = $state('');
	let filterLocation = $state('');
	let filterBudget = $state('');
	let filterPrice = $state('');
	let searchQuery = $state('');
	let sortBy = $state('name_asc');

	let filteredVendors = $derived(
		vendors
			.filter((v) => {
				const q = searchQuery.toLowerCase();
				const matchesSearch =
					q === '' ||
					(v['Vendor Name'] || '').toLowerCase().includes(q) ||
					(v.Description || '').toLowerCase().includes(q);

				return (
					matchesSearch &&
					(filterCategory === '' ||
						(v.Category ? String(v.Category) : '')
							.toLowerCase()
							.includes(filterCategory.toLowerCase())) &&
					(filterLocation === '' ||
						(v.Location ? String(v.Location) : '').toLowerCase() ===
							filterLocation.toLowerCase()) &&
					(filterBudget === '' ||
						(v['Budget Tier'] ? String(v['Budget Tier']) : '')
							.toLowerCase()
							.includes(filterBudget.toLowerCase())) &&
					(filterPrice === '' ||
						(v.Price ? String(v.Price) : '').toLowerCase().includes(filterPrice.toLowerCase()))
				);
			})
			.sort((a, b) => {
				if (sortBy === 'name_asc')
					return (a['Vendor Name'] || '').localeCompare(b['Vendor Name'] || '');
				if (sortBy === 'name_desc')
					return (b['Vendor Name'] || '').localeCompare(a['Vendor Name'] || '');
				if (sortBy === 'category') return (a.Category || '').localeCompare(b.Category || '');
				return 0;
			})
	);

	let uniqueLocations = $derived(
		[...new Set(vendors.map((v) => v.Location?.trim()).filter(Boolean))].sort()
	);

	function showStatus(msg: string) {
		statusMessage = msg;
		showStatusModal = true;
	}

	let formVendor = $state({
		name: '',
		phone: '',
		acType: 'Not specified',
		category: 'Catering',
		location: '',
		budgetTier: [],
		price: '',
		services: '',
		description: '',
		tradition: [] as string[],
		diet: [] as string[],
		guestCapacity: '',
		priceBudget: '',
		priceStandard: '',
		priceSemiPremium: '',
		pricePremium: '',
		priceLuxury: '',
		discount: 0,
		eventsDone: 0,
		starRating: '4★',
		startingPrice: ''
	});

	onMount(() => {
		fetchVendors();
	});

	async function fetchVendors() {
		isLoading = true;
		console.log('Fetching vendors from Appwrite...');
		try {
			let allDocs: any[] = [];
			let offset = 0;
			let hasMore = true;
			while (hasMore) {
				const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
					Query.limit(100),
					Query.offset(offset)
				]);
				allDocs.push(...response.documents);
				if (response.documents.length < 100) hasMore = false;
				else offset += 100;
			}
			console.log('Appwrite response received:', allDocs.length, 'docs');
			vendors = allDocs.map((doc) => ({
				id: doc.$id,
				'Vendor Name': doc.name,
			phone: doc.phone,
			acType: doc.acType,
				Category: doc.category,
				Location: doc.location,
				'Budget Tier': doc.budgetTier,
				Price: doc.price,
				Services: doc.services,
				Description: doc.description,
				tradition: doc.tradition,
				diet: doc.diet,
				guestCapacity: doc.guestCapacity,
				startingPrice: doc.startingPrice
			}));
			console.log('Vendors mapped successfully.');
		} catch (error) {
			console.error('Error fetching vendors:', error);
			if (
				(error as any).code >= 500 ||
				error.message === 'Failed to fetch' ||
				error.message === 'Network request failed'
			) {
				showStatus(
					`Appwrite is down or blocked. (${error.message}). Loaded offline fallback data.`
				);
				vendors = mockVendors.map((v, i) => ({
					id: 'mock-' + i,
					'Vendor Name': v['Vendor Name'],
					Category: v.Category,
					Location: v.Location,
					'Budget Tier': v['Budget Tier'],
					Price: v.Price,
					Services: v.Services,
					Description: v.Description,
					tradition: [],
					diet: [],
					guestCapacity: '',
					startingPrice: ''
				}));
			} else if (
				(error as any).code === 404 ||
				(error as any).code === 401 ||
				(error as any).code === 403
			) {
				showStatus(
					'Please ensure your Appwrite Database and Collection are created and IDs are set in the code.'
				);
			}
		} finally {
			isLoading = false;
			console.log('isLoading set to false');
		}
	}

	function openAddModal() {
		editMode = false;
		currentVendorId = null;
		formVendor = {
			name: '',
				phone: '',
				acType: 'Not specified',
			category: 'Catering',
			location: '',
			budgetTier: [],
			price: '',
			priceBudget: '',
			priceStandard: '',
			priceSemiPremium: '',
			pricePremium: '',
			priceLuxury: '',
			services: '',
			description: '',
			tradition: [],
			diet: [],
			guestCapacity: '',
			discount: 0,
			eventsDone: 0,
			starRating: '4★',
			startingPrice: ''
		};
		showModal = true;
	}

	function parsePrice(priceStr: string) {
		try {
			return JSON.parse(priceStr || '{}');
		} catch (e) {
			return { budget: priceStr || '', standard: '', semipremium: '', premium: '', luxury: '' };
		}
	}

	function openEditModal(vendor: any) {
		editMode = true;
		currentVendorId = vendor.id;
		let pObj = parsePrice(vendor.Price);
		formVendor = {
			name: vendor['Vendor Name'],
			phone: vendor.phone || '',
			acType: vendor.acType || 'Not specified',
			category: vendor.Category,
			location: vendor.Location,
			budgetTier: vendor['Budget Tier']
				? vendor['Budget Tier'].split(',').map((s: string) => s.trim())
				: [],
			price: vendor.Price || '',
			priceBudget: pObj.budget || '',
			priceStandard: pObj.standard || '',
			priceSemiPremium: pObj.semipremium || '',
			pricePremium: pObj.premium || '',
			priceLuxury: pObj.luxury || '',
			services: vendor.Services,
			description: vendor.Description || '',
			tradition: vendor.tradition ? vendor.tradition.split(',').map((s: string) => s.trim()) : [],
			diet: vendor.diet ? vendor.diet.split(',').map((s: string) => s.trim()) : [],
			guestCapacity: vendor.guestCapacity || '',
			discount: vendor.discount || 0,
			eventsDone: vendor.eventsDone || 0,
			starRating: vendor.starRating || '4★',
			startingPrice: vendor.startingPrice || ''
		};
		showModal = true;
	}

	async function saveVendor() {
		isSaving = true;
		try {
			const payload = {
				name: formVendor.name,
				phone: formVendor.phone,
				acType: formVendor.acType,
				category: formVendor.category,
				location: formVendor.location,
				budgetTier: Array.isArray(formVendor.budgetTier)
					? formVendor.budgetTier.join(', ')
					: formVendor.budgetTier,
				price: JSON.stringify({
					budget: formVendor.priceBudget,
					standard: formVendor.priceStandard,
					semipremium: formVendor.priceSemiPremium,
					premium: formVendor.pricePremium,
					luxury: formVendor.priceLuxury
				}),
				services: formVendor.services,
				description: formVendor.description,
				tradition: Array.isArray(formVendor.tradition)
					? formVendor.tradition.join(', ')
					: formVendor.tradition,
				diet: Array.isArray(formVendor.diet) ? formVendor.diet.join(', ') : formVendor.diet,
				guestCapacity: formVendor.guestCapacity,
				discount: Number(formVendor.discount),
				eventsDone: Number(formVendor.eventsDone),
				starRating: formVendor.starRating,
				startingPrice: formVendor.startingPrice
			};

			if (editMode && currentVendorId) {
				await databases.updateDocument(DATABASE_ID, COLLECTION_ID, currentVendorId, payload);
			} else {
				await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), payload);
			}
			showModal = false;
			fetchVendors();
		} catch (error) {
			console.error('Error saving vendor:', error);
			showStatus('Failed to save vendor. Please check console and permissions.');
		} finally {
			isSaving = false;
		}
	}

	function promptDelete(id: string) {
		vendorToDelete = id;
		showDeleteModal = true;
	}

	async function confirmDelete() {
		if (!vendorToDelete) return;
		try {
			await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, vendorToDelete);
			showDeleteModal = false;
			vendorToDelete = null;
			fetchVendors();
		} catch (error) {
			console.error('Error deleting vendor:', error);
			showDeleteModal = false;
			vendorToDelete = null;
			showStatus('Failed to delete vendor.');
		}
	}
</script>

<div class="dashboard-container">
	<div class="header">
		<h1>Vendor Management Dashboard</h1>
		<button class="btn-primary" onclick={openAddModal}>+ Add New Vendor</button>
	</div>

	<div
		class="search-sort-bar"
		style="display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap;"
	>
		<input
			type="text"
			placeholder="🔍 Search vendors by name or description..."
			bind:value={searchQuery}
			style="flex: 2; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans);"
		/>
		<select
			bind:value={sortBy}
			style="flex: 1; min-width: 200px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; font-family: var(--font-sans);"
		>
			<option value="name_asc">Sort by Name (A-Z)</option>
			<option value="name_desc">Sort by Name (Z-A)</option>
			<option value="category">Sort by Category</option>
		</select>
	</div>

	<div class="filters-bar">
		<select bind:value={filterCategory}>
			<option value="">All Categories</option>
			<option value="Catering">Catering</option>
			<option value="Photography">Photography</option>
			<option value="Event Decoration">Event Decoration</option>
			<option value="Makeup">Makeup</option>
			<option value="Fusion & DJs">Fusion & DJs</option>
			<option value="Decors">Decors</option>
			<option value="Car Rental">Car Rental</option>
			<option value="Event Coordinator">Event Coordinator</option>
			<option value="Anchor">Anchor</option>
		</select>

		<select bind:value={filterLocation}>
			<option value="">All Locations</option>
			{#each uniqueLocations as loc}
				<option value={loc}>{loc}</option>
			{/each}
		</select>

		<select bind:value={filterBudget}>
			<option value="">All Budgets</option>
			<option value="budget">Budget</option>
			<option value="moderate">Moderate</option>
			<option value="semi-premium">Semi-Premium</option>
			<option value="premium">Premium</option>
			<option value="luxury">Luxury</option>
			<option value="intimate">Intimate</option>
		</select>

		<input type="text" placeholder="Filter by Price..." bind:value={filterPrice} />
	</div>

	{#if isLoading}
		<p>Loading vendors from Appwrite...</p>
	{:else}
		<div class="table-container">
			<table>
				<thead>
					<tr>
						<th>Vendor Name</th>
						<th>Category</th>
						<th>Location</th>
						<th>Phone</th>
						<th>AC / Non-AC</th>
						<th>Budget Tier</th>
						<th>Price</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredVendors as vendor}
						<tr>
							<td>{vendor['Vendor Name']}</td>
							<td>{vendor.Category}</td>
							<td>{vendor.Location}</td>
							<td>{vendor.phone || '—'}</td>
							<td>{vendor.acType || '—'}</td>
							<td>{vendor['Budget Tier']}</td>
							<td
								>{vendor.Price && vendor.Price.includes('{')
									? 'Tier Pricing Set'
									: vendor.Price || 'Contact for pricing'}</td
							>
							<td class="actions-cell">
								<button class="btn-edit" onclick={() => openEditModal(vendor)}>Edit</button>
								<button class="btn-delete" onclick={() => promptDelete(vendor.id)}>Delete</button>
							</td>
						</tr>
					{:else}
						<tr>
							<td colspan="6" class="empty-state">No vendors found. Add one to get started!</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

{#if showModal}
	<div class="modal-overlay">
		<div class="modal" data-lenis-prevent="true">
			<h2>{editMode ? 'Edit Vendor' : 'Add New Vendor'}</h2>
			<div class="form-group">
				<label>Vendor Name</label>
				<input type="text" bind:value={formVendor.name} placeholder="e.g. Royal Feasts" />
			</div>
			<div class="form-group">
				<label>Category</label>
				<select bind:value={formVendor.category}>
					<option value="Catering">Catering</option>
					<option value="Photography">Photography</option>
					<option value="Event Decoration">Event Decoration</option>
					<option value="Makeup">Makeup</option>
					<option value="Fusion & DJs">Fusion & DJs</option>
					<option value="Decors">Decors</option>
					<option value="Car Rental">Car Rental</option>
					<option value="Event Coordinator">Event Coordinator</option>
					<option value="Anchor">Anchor</option>
				</select>
			</div>
			<div style="display: flex; gap: 1rem;">
				<div class="form-group" style="flex:1;">
					<label>Phone Number</label>
					<input type="tel" bind:value={formVendor.phone} placeholder="e.g. +91 7592931000" />
				</div>
				<div class="form-group" style="flex:1;">
					<label>AC / Non-AC</label>
					<select bind:value={formVendor.acType}>
						<option>Not specified</option>
						<option>AC</option>
						<option>Non-AC</option>
						<option>AC & Non-AC</option>
					</select>
				</div>
			</div>
			<div class="form-group">
				<label>Location</label>
				<input
					type="text"
					bind:value={formVendor.location}
					placeholder="e.g. Thrissur, Ernakulam"
				/>
			</div>
			<div class="form-group">
				<label>Budget Tier</label>
				<div class="checkbox-group">
					{#each ['Budget', 'Standard', 'Semi Premium', 'Premium', 'Luxury', 'Intimate'] as tier}
						<label class="checkbox-label">
							<input type="checkbox" bind:group={formVendor.budgetTier} value={tier} />
							{tier}
						</label>
					{/each}
				</div>
			</div>
			<div class="form-group" style="padding: 1rem; background: rgba(212, 175, 55, 0.05); border: 1px solid var(--accent-gold); border-radius: 4px; margin-bottom: 1.5rem;">
				<label class="checkbox-label" style="font-weight: bold; color: var(--accent-gold) !important; font-size: 0.9rem !important;">
					<input type="checkbox" onchange={(e) => {
						if (e.currentTarget.checked) {
							formVendor.tradition = ['Hindu', 'Islamic', 'Sikh', 'Christian', 'Jain', 'Intercultural'];
							formVendor.diet = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Halal', 'Jain'];
						} else {
							formVendor.tradition = [];
							formVendor.diet = [];
						}
					}} checked={formVendor.tradition.length === 6 && formVendor.diet.length === 5} />
					Select All Preferences Globally (Cultural & Dietary)
				</label>
			</div>

			<div class="form-group">
				<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
					<label style="margin-bottom: 0;">Cultural Preference</label>
					<label class="checkbox-label" style="font-size: 0.75rem !important; color: var(--accent-gold) !important; margin: 0 !important; cursor: pointer;">
						<input type="checkbox" onchange={(e) => {
							if (e.currentTarget.checked) formVendor.tradition = ['Hindu', 'Islamic', 'Sikh', 'Christian', 'Jain', 'Intercultural'];
							else formVendor.tradition = [];
						}} checked={formVendor.tradition.length === 6} />
						Select All Cultural
					</label>
				</div>
				<div class="checkbox-group">
					{#each ['Hindu', 'Islamic', 'Sikh', 'Christian', 'Jain', 'Intercultural'] as trad}
						<label class="checkbox-label">
							<input type="checkbox" bind:group={formVendor.tradition} value={trad} />
							{trad}
						</label>
					{/each}
				</div>
			</div>
			<div class="form-group">
				<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
					<label style="margin-bottom: 0;">Dietary Preference</label>
					<label class="checkbox-label" style="font-size: 0.75rem !important; color: var(--accent-gold) !important; margin: 0 !important; cursor: pointer;">
						<input type="checkbox" onchange={(e) => {
							if (e.currentTarget.checked) formVendor.diet = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Halal', 'Jain'];
							else formVendor.diet = [];
						}} checked={formVendor.diet.length === 5} />
						Select All Dietary
					</label>
				</div>
				<div class="checkbox-group">
					{#each ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Halal', 'Jain'] as dt}
						<label class="checkbox-label">
							<input type="checkbox" bind:group={formVendor.diet} value={dt} />
							{dt}
						</label>
					{/each}
				</div>
			</div>
			<div class="form-group">
				<label>Guest Capacity (Max Guests)</label>
				<input
					type="text"
					bind:value={formVendor.guestCapacity}
					placeholder="e.g. 500 or 150-1000"
				/>
			</div>
			<div class="form-group">
				<label>Tier-Based Pricing (Range)</label>
				<div style="display:flex; flex-direction:column; gap:0.5rem;">
					<input
						type="text"
						bind:value={formVendor.priceBudget}
						placeholder="Budget (e.g. ₹20,000 or ₹250/plate)"
					/>
					<input type="text" bind:value={formVendor.priceStandard} placeholder="Standard" />
					<input type="text" bind:value={formVendor.priceSemiPremium} placeholder="Semi Premium" />
					<input type="text" bind:value={formVendor.pricePremium} placeholder="Premium" />
					<input type="text" bind:value={formVendor.priceLuxury} placeholder="Luxury" />
				</div>
			</div>
			<div class="form-group">
				<label>Services</label>
				<input
					type="text"
					bind:value={formVendor.services}
					placeholder="e.g. Catering, Kerala Sadya"
				/>
			</div>
			<div class="form-group">
				<label>Description</label>
				<textarea bind:value={formVendor.description} rows="3"></textarea>
			</div>
			<div style="display: flex; gap: 1rem;">
				<div class="form-group" style="flex:1;">
					<label>Bride & Groom Discount (%)</label>
					<input type="number" bind:value={formVendor.discount} placeholder="e.g. 10" />
				</div>
				<div class="form-group" style="flex:1;">
					<label>Events Done</label>
					<input type="number" bind:value={formVendor.eventsDone} placeholder="e.g. 25" />
				</div>
				<div class="form-group" style="flex:1;">
					<label>Star Rating</label>
					<select bind:value={formVendor.starRating}>
						<option value="3★">★★★☆☆ (3 stars)</option>
						<option value="3.5★">★★★½☆ (3.5 stars)</option>
						<option value="4★">★★★★☆ (4 stars)</option>
						<option value="4.5★">★★★★½ (4.5 stars)</option>
						<option value="5★">★★★★★ (5 stars)</option>
					</select>
				</div>
			</div>
			<div class="form-group">
				<label>Starting Price (for display)</label>
				<input type="text" bind:value={formVendor.startingPrice} placeholder="e.g. ₹25,000" />
			</div>
			<div class="modal-actions">
				<button class="btn-cancel" onclick={() => (showModal = false)}>Cancel</button>
				<button class="btn-save" onclick={saveVendor} disabled={isSaving}>
					{isSaving ? 'Saving...' : 'Save Vendor'}
				</button>
			</div>
		</div>
	</div>
{/if}

{#if showDeleteModal}
	<div class="modal-overlay">
		<div class="modal" data-lenis-prevent="true" style="max-width: 400px; text-align: center;">
			<h2 style="color: #e74c3c;">Delete Vendor</h2>
			<p style="color: var(--text-secondary); margin-bottom: 2rem;">
				Are you sure you want to delete this vendor? This action cannot be undone.
			</p>
			<div class="modal-actions" style="justify-content: center;">
				<button class="btn-cancel" onclick={() => (showDeleteModal = false)}>Cancel</button>
				<button
					class="btn-delete"
					style="padding: 0.75rem 2rem; border-radius: 4px; border: none; background: #e74c3c; color: white;"
					onclick={confirmDelete}
				>
					Delete
				</button>
			</div>
		</div>
	</div>
{/if}

{#if showStatusModal}
	<div class="modal-overlay">
		<div class="modal" data-lenis-prevent="true" style="max-width: 400px; text-align: center;">
			<h2>Notice</h2>
			<p style="color: var(--text-secondary); margin-bottom: 2rem;">{statusMessage}</p>
			<div class="modal-actions" style="justify-content: center;">
				<button class="btn-save" onclick={() => (showStatusModal = false)}>OK</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.dashboard-container {
		max-width: 1200px;
		margin: 0 auto;
		font-family: var(--font-sans);
	}
	.header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 3rem;
	}
	.header h1 {
		font-size: 2.5rem;
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-weight: normal;
	}

	.filters-bar {
		display: flex;
		gap: 1rem;
		margin-bottom: 2rem;
		flex-wrap: wrap;
	}
	.filters-bar input,
	.filters-bar select {
		flex: 1;
		min-width: 200px;
		padding: 0.75rem 1rem;
		border: 1px solid var(--card-border);
		border-radius: 4px;
		background: #fff;
		color: var(--text-primary);
		font-family: var(--font-sans);
		font-size: 0.85rem;
		transition: border-color 0.3s ease;
	}
	.filters-bar input:focus,
	.filters-bar select:focus {
		outline: none;
		border-color: var(--accent-gold);
	}

	.table-container {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 4px;
		overflow: hidden;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
	}
	table {
		width: 100%;
		border-collapse: collapse;
	}
	th,
	td {
		padding: 1.5rem;
		text-align: left;
		border-bottom: 1px solid var(--card-border);
		color: var(--text-primary);
	}
	th {
		background: rgba(212, 175, 55, 0.03);
		font-weight: 600;
		text-transform: uppercase;
		font-size: 0.75rem;
		letter-spacing: 2px;
		color: var(--accent-gold);
	}
	.actions-cell {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		white-space: nowrap;
	}
	tr:hover {
		background: rgba(212, 175, 55, 0.02);
	}
	.empty-state {
		text-align: center;
		padding: 3rem;
		color: var(--text-secondary);
	}
	.btn-primary {
		background: var(--accent-gradient);
		color: #fff;
		padding: 0.75rem 1.5rem;
		border: none;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		transition: all 0.3s ease;
		box-shadow: 0 4px 15px var(--accent-glow);
	}
	.btn-primary:hover {
		background: var(--accent-gold-hover);
		transform: translateY(-2px);
	}
	.btn-edit {
		background: transparent;
		border: 1px solid var(--accent-gold);
		color: var(--accent-gold);
		padding: 0.4rem 0.8rem;
		border-radius: 4px;
		cursor: pointer;
		margin-right: 0.5rem;
		text-transform: uppercase;
		font-size: 0.7rem;
		transition: all 0.3s ease;
	}
	.btn-edit:hover {
		background: rgba(212, 175, 55, 0.1);
	}
	.btn-delete {
		background: transparent;
		border: 1px solid #e74c3c;
		color: #e74c3c;
		padding: 0.4rem 0.8rem;
		border-radius: 4px;
		cursor: pointer;
		text-transform: uppercase;
		font-size: 0.7rem;
		transition: all 0.3s ease;
	}
	.btn-delete:hover {
		background: rgba(231, 76, 60, 0.1);
	}

	/* Modal */
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.5);
		backdrop-filter: blur(5px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
	}
	.modal {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		padding: 3rem;
		width: 90%;
		max-width: 600px;
		max-height: 90vh;
		overflow-y: auto;
		border-radius: 8px;
		box-shadow: 0 25px 50px rgba(0, 0, 0, 0.1);
	}
	.modal h2 {
		margin-bottom: 2rem;
		color: var(--accent-gold);
		font-family: var(--font-serif);
		font-weight: normal;
		font-size: 2rem;
	}
	.form-group {
		margin-bottom: 1.5rem;
	}
	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		color: var(--text-secondary);
	}
	.form-group input,
	.form-group select,
	.form-group textarea {
		width: 100%;
		padding: 1rem;
		border: 1px solid var(--card-border);
		border-radius: 4px;
		background: #fff;
		color: var(--text-primary);
		font-family: var(--font-sans);
		transition: border-color 0.3s ease;
	}
	.form-group input:focus,
	.form-group select:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: var(--accent-gold);
	}
	.checkbox-group {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		padding: 0.5rem 0;
	}
	.checkbox-label {
		display: flex !important;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.85rem !important;
		text-transform: none !important;
		color: var(--text-primary) !important;
		cursor: pointer;
		margin-bottom: 0 !important;
	}
	.checkbox-label input {
		width: auto !important;
		padding: 0 !important;
		margin: 0;
	}
	.form-group select option {
		background: #fff;
		color: var(--text-primary);
	}
	.modal-actions {
		display: flex;
		justify-content: flex-end;
		gap: 1.5rem;
		margin-top: 3rem;
	}
	.btn-cancel {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 1px;
		cursor: pointer;
		font-size: 0.8rem;
	}
	.btn-cancel:hover {
		color: var(--text-primary);
	}
	.btn-save {
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		padding: 0.75rem 2rem;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		box-shadow: 0 4px 15px var(--accent-glow);
	}
	.btn-save:hover {
		background: var(--accent-gold-hover);
	}
	.btn-save:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}
</style>

