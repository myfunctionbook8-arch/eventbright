<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { Query } from 'appwrite';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Consultations';

	let consultations = $state<any[]>([]);
	let isLoading = $state(true);

	let searchQuery = $state('');
	let filterTier = $state('All');

	let filteredConsultations = $derived(
		consultations.filter((lead) => {
			const q = searchQuery.toLowerCase();
			const matchesSearch =
				q === '' ||
				(lead.name || '').toLowerCase().includes(q) ||
				(lead.email || '').toLowerCase().includes(q) ||
				(lead.phone || '').toLowerCase().includes(q) ||
				(lead.city || '').toLowerCase().includes(q);

			const matchesTier = filterTier === 'All' || lead.budgetTier === filterTier;

			return matchesSearch && matchesTier;
		})
	);

	onMount(async () => {
		try {
			const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
				Query.orderDesc('$createdAt'),
				Query.limit(50)
			]);
			consultations = response.documents.map((doc) => ({
				...doc,
				selectedVendorsParsed: parseVendors(doc.selectedVendors)
			}));
		} catch (error) {
			console.error('Error fetching consultations:', error);
		} finally {
			isLoading = false;
		}
	});

	function parseVendors(jsonStr: string): Record<string, any> {
		if (!jsonStr) return {};
		try {
			return JSON.parse(jsonStr);
		} catch (e) {
			return {};
		}
	}

	function formatDate(isoString: string) {
		if (!isoString) return '';
		return new Date(isoString).toLocaleString('en-IN', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<div class="dashboard-container">
	<div class="header">
		<div>
			<h1>Consultations & Leads</h1>
			<p class="subtitle">Manage AI-generated consultation requests</p>
		</div>
	</div>

	{#if isLoading}
		<div class="empty-state">Loading consultations...</div>
	{:else}
		<div
			class="controls-panel"
			style="display: flex; gap: 1rem; margin-bottom: 2rem; flex-wrap: wrap;"
		>
			<input
				type="text"
				placeholder="🔍 Search leads by name, email, phone, or city..."
				bind:value={searchQuery}
				style="flex: 2; min-width: 250px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: rgba(255,255,255,0.03); color: var(--text-primary); font-family: var(--font-sans);"
			/>
			<select
				bind:value={filterTier}
				style="flex: 1; min-width: 150px; padding: 0.8rem 1rem; border: 1px solid var(--card-border); border-radius: 4px; background: var(--card-bg); color: var(--text-primary); font-family: var(--font-sans); cursor: pointer;"
			>
				<option value="All">All Budget Tiers</option>
				<option value="budget">Budget</option>
				<option value="moderate">Moderate</option>
				<option value="premium">Premium</option>
			</select>
		</div>

		{#if filteredConsultations.length === 0}
			<div class="empty-state">No consultations match your search criteria.</div>
		{:else}
			<div class="consultation-list">
				{#each filteredConsultations as lead}
					<div class="consultation-card">
						<div class="card-header">
							<div>
								<h3>{lead.name}</h3>
								<p class="date">{formatDate(lead.$createdAt)}</p>
							</div>
							<div class="tier-badge">{lead.budgetTier || 'Unknown Tier'}</div>
						</div>

						<div class="card-body">
							<div class="contact-info">
								<p><strong>Email:</strong> <a href="mailto:{lead.email}">{lead.email}</a></p>
								<p><strong>Phone:</strong> <a href="tel:{lead.phone}">{lead.phone}</a></p>
								<p><strong>Location:</strong> {lead.city || lead.address || 'Not specified'}</p>
							</div>

							<div class="preferences">
								<p><strong>Tradition:</strong> {lead.tradition || 'Any'}</p>
								<p><strong>Dietary:</strong> {lead.diet || 'Any'}</p>
								<p><strong>Guest Count:</strong> {lead.guestCount || 'Not specified'}</p>
							</div>

							{#if lead.requirements}
								<div class="requirements">
									<strong>Special Requirements:</strong>
									<p style="white-space: pre-wrap; font-family: monospace; font-size: 0.9rem;">
										{lead.requirements}
									</p>
								</div>
							{/if}

							{#if Object.keys(lead.selectedVendorsParsed).length > 0}
								<div class="vendors-box">
									<h4>AI Selected Vendors</h4>
									<ul>
										{#each Object.entries(lead.selectedVendorsParsed) as [category, vendor]}
											{#if vendor}
												<li><strong>{category}:</strong> {(vendor as any)['Vendor Name']}</li>
											{/if}
										{/each}
									</ul>
								</div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.dashboard-container {
		max-width: 1000px;
		margin: 0 auto;
	}
	.header {
		margin-bottom: 2rem;
	}
	h1 {
		font-size: 2rem;
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-weight: normal;
		margin: 0 0 0.5rem 0;
	}
	.subtitle {
		color: var(--text-secondary);
		font-size: 0.9rem;
		margin: 0;
	}
	.empty-state {
		text-align: center;
		padding: 3rem;
		color: var(--text-secondary);
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
	}

	.consultation-list {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.consultation-card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 1.5rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
	}
	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		border-bottom: 1px solid var(--card-border);
		padding-bottom: 1rem;
		margin-bottom: 1rem;
	}
	.card-header h3 {
		margin: 0 0 0.25rem 0;
		color: var(--text-primary);
		font-family: var(--font-serif);
		font-size: 1.25rem;
	}
	.date {
		margin: 0;
		color: var(--text-secondary);
		font-size: 0.8rem;
	}
	.tier-badge {
		background: rgba(212, 175, 55, 0.1);
		color: var(--accent-gold);
		padding: 0.4rem 1rem;
		border-radius: 50px;
		font-size: 0.75rem;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		border: 1px solid rgba(212, 175, 55, 0.3);
	}

	.card-body {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}

	.contact-info p,
	.preferences p {
		margin: 0 0 0.5rem 0;
		font-size: 0.9rem;
		color: var(--text-secondary);
	}
	.contact-info strong,
	.preferences strong {
		color: var(--text-primary);
		display: inline-block;
		width: 90px;
	}
	.contact-info a {
		color: var(--accent-gold);
		text-decoration: none;
	}
	.contact-info a:hover {
		text-decoration: underline;
	}

	.requirements {
		grid-column: 1 / -1;
		background: rgba(0, 0, 0, 0.02);
		padding: 1rem;
		border-radius: 4px;
		border-left: 2px solid var(--accent-gold);
	}
	.requirements strong {
		display: block;
		font-size: 0.85rem;
		color: var(--text-primary);
		margin-bottom: 0.5rem;
		text-transform: uppercase;
		letter-spacing: 1px;
	}
	.requirements p {
		margin: 0;
		font-size: 0.9rem;
		color: var(--text-secondary);
		line-height: 1.5;
	}

	.vendors-box {
		grid-column: 1 / -1;
		margin-top: 0.5rem;
	}
	.vendors-box h4 {
		margin: 0 0 0.75rem 0;
		color: var(--accent-gold);
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 1px;
	}
	.vendors-box ul {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 0.75rem;
	}
	.vendors-box li {
		background: rgba(212, 175, 55, 0.03);
		padding: 0.75rem;
		border-radius: 4px;
		border: 1px solid rgba(212, 175, 55, 0.1);
		font-size: 0.85rem;
		color: var(--text-secondary);
	}
	.vendors-box li strong {
		display: block;
		color: var(--text-primary);
		margin-bottom: 0.25rem;
	}
</style>

