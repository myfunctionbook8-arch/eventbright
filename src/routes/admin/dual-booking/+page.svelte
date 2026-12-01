<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { Query } from 'appwrite';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Contacts';

	let claims = $state<any[]>([]);
	let isLoading = $state(true);
	let searchQuery = $state('');

	let filteredClaims = $derived(
		claims.filter((c) => {
			const q = searchQuery.toLowerCase();
			return q === '' ||
				(c.name || '').toLowerCase().includes(q) ||
				(c.email || '').toLowerCase().includes(q) ||
				(c.message || '').toLowerCase().includes(q);
		})
	);

	onMount(async () => {
		try {
			const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
				Query.orderDesc('$createdAt'),
				Query.limit(100)
			]);

			let dualClaims = res.documents.filter(d => 
				d.message && d.message.includes('Dual Booking Offer Claim')
			);

			dualClaims.sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
			claims = dualClaims;
		} catch (e) {
			console.error(e);
		}
		isLoading = false;
	});
</script>

<div class="admin-page">
	<div class="header">
		<h1>Dual Booking Claims</h1>
		<p class="subtitle">Manage exclusive dual booking offer submissions.</p>
	</div>

	<div class="controls-panel">
		<input
			type="text"
			placeholder="🔍 Search by name, email..."
			bind:value={searchQuery}
			class="search-input"
		/>
	</div>

	<div class="card">
		{#if isLoading}
			<div class="loading">Loading claims...</div>
		{:else if filteredClaims.length === 0}
			<div class="empty-state">No claims found.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Date</th>
							<th>Name</th>
							<th>Contact</th>
							<th>Details</th>
						</tr>
					</thead>
					<tbody>
						{#each filteredClaims as claim}
							<tr>
								<td class="date-col">{new Date(claim.$createdAt).toLocaleDateString()}</td>
								<td class="name-col">{claim.name}</td>
								<td>
									<div class="contact-info">
										<a href="mailto:{claim.email}">{claim.email}</a>
										{#if claim.phone}
											<span>{claim.phone}</span>
										{/if}
									</div>
								</td>
								<td class="message-col">
									<span class="badge offer">Special Offer</span>
									<div class="msg-text" style="white-space: pre-wrap;">{claim.message.replace('Dual Booking Offer Claim\n\n', '')}</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</div>

<style>
	.admin-page { padding: 2rem; }
	.header { margin-bottom: 2rem; }
	.header h1 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-size: 2.5rem;
		margin-bottom: 0.5rem;
	}
	.subtitle { color: var(--text-secondary); }
	.card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 2rem;
	}
	.loading, .empty-state { text-align: center; color: var(--text-secondary); padding: 3rem 0; }
	.controls-panel { display: flex; gap: 1rem; margin-bottom: 2rem; }
	.search-input {
		flex: 1;
		padding: 0.8rem 1rem;
		border: 1px solid var(--card-border);
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.03);
		color: var(--text-primary);
		font-family: var(--font-sans);
	}
	.search-input:focus { outline: none; border-color: var(--accent-gold); }
	.table-container { overflow-x: auto; }
	table { width: 100%; border-collapse: collapse; text-align: left; }
	th {
		padding: 1rem;
		border-bottom: 1px solid var(--accent-gold);
		color: var(--text-secondary);
		font-weight: normal;
		text-transform: uppercase;
		font-size: 0.85rem;
		letter-spacing: 1px;
	}
	td {
		padding: 1rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.05);
		vertical-align: top;
	}
	.date-col { color: var(--text-secondary); font-size: 0.9rem; white-space: nowrap; }
	.name-col { font-weight: bold; color: var(--text-primary); }
	.contact-info { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9rem; }
	.contact-info a { color: var(--accent-gold); text-decoration: none; }
	.contact-info span { color: var(--text-secondary); }
	.message-col { max-width: 400px; }
	.msg-text { font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-top: 0.5rem; }
	.badge {
		display: inline-block; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.7rem;
		font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem;
	}
	.badge.offer { background: rgba(212, 175, 55, 0.2); color: var(--accent-gold); border: 1px solid var(--accent-gold); }
</style>

