<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { Query } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'VenueInquiries';

	let inquiries = $state<any[]>([]);
	let isLoading = $state(true);

	let searchQuery = $state('');
	let sortBy = $state('received_desc');

	let filteredInquiries = $derived(
		inquiries
			.filter((inq) => {
				const q = searchQuery.toLowerCase();
				return (
					q === '' ||
					(inq.name || '').toLowerCase().includes(q) ||
					(inq.email || '').toLowerCase().includes(q) ||
					(inq.venueName || '').toLowerCase().includes(q)
				);
			})
			.sort((a, b) => {
				if (sortBy === 'received_desc')
					return new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime();
				if (sortBy === 'received_asc')
					return new Date(a.$createdAt).getTime() - new Date(b.$createdAt).getTime();
				if (sortBy === 'event_asc')
					return new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
				if (sortBy === 'event_desc')
					return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime();
				return 0;
			})
	);

	onMount(async () => {
		try {
			const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
				Query.orderDesc('$createdAt'),
				Query.limit(100)
			]);
			inquiries = response.documents;
		} catch (e) {
			console.error(e);
			toast.show('Failed to fetch venue inquiries.', 'error');
		} finally {
			isLoading = false;
		}
	});

	async function deleteInquiry(id: string) {
		if (!confirm('Are you sure you want to delete this inquiry?')) return;
		try {
			await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
			inquiries = inquiries.filter((inq) => inq.$id !== id);
			toast.show('Inquiry deleted.', 'success');
		} catch (e) {
			console.error(e);
			toast.show('Failed to delete inquiry.', 'error');
		}
	}
</script>

<div class="admin-inquiries-page">
	<div class="header">
		<h1>Venue Inquiries</h1>
		<p class="subtitle">
			Manage and respond to consultation requests submitted on Venue Details pages.
		</p>
	</div>

	<div class="controls-panel">
		<input
			type="text"
			placeholder="🔍 Search by name, email, or venue..."
			bind:value={searchQuery}
			class="search-input"
		/>
		<select bind:value={sortBy} class="filter-select">
			<option value="received_desc">Sort: Newest Received</option>
			<option value="received_asc">Sort: Oldest Received</option>
			<option value="event_asc">Sort: Upcoming Event Date</option>
			<option value="event_desc">Sort: Furthest Event Date</option>
		</select>
	</div>

	<div class="card">
		{#if isLoading}
			<div class="loading">Loading inquiries...</div>
		{:else if filteredInquiries.length === 0}
			<div class="empty-state">No venue inquiries match your search criteria.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Date Received</th>
							<th>Customer details</th>
							<th>Venue Selected</th>
							<th>Desired Event Date</th>
							<th style="text-align: right;">Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each filteredInquiries as inq}
							<tr>
								<td class="date-col">
									{new Date(inq.$createdAt).toLocaleDateString()}
									<span class="time-stamp"
										>{new Date(inq.$createdAt).toLocaleTimeString([], {
											hour: '2-digit',
											minute: '2-digit'
										})}</span
									>
								</td>
								<td>
									<div class="customer-info">
										<strong class="name">{inq.name}</strong>
										<a href="mailto:{inq.email}" class="link">{inq.email}</a>
										<span class="phone">{inq.phone}</span>
									</div>
								</td>
								<td>
									<div class="venue-cell">
										<span class="venue-tag">🏢 {inq.venueName}</span>
										<span class="id-tag">ID: {inq.venueId}</span>
									</div>
								</td>
								<td class="event-date-col">
									<span class="calendar-icon">📅</span>
									<strong
										>{new Date(inq.eventDate).toLocaleDateString('en-US', {
											weekday: 'short',
											year: 'numeric',
											month: 'short',
											day: 'numeric'
										})}</strong
									>
								</td>
								<td style="text-align: right;">
									<button class="delete-btn" onclick={() => deleteInquiry(inq.$id)}
										>🗑️ Delete</button
									>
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
	.admin-inquiries-page {
		max-width: 1000px;
		margin: 0 auto;
		font-family: var(--font-sans);
		color: var(--text-primary);
	}

	.header {
		margin-bottom: 2.5rem;
	}
	.header h1 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-size: 2.5rem;
		margin: 0 0 0.5rem 0;
		font-weight: normal;
	}
	.subtitle {
		color: var(--text-secondary);
		margin: 0;
	}

	.card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 2rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
	}

	.controls-panel {
		display: flex;
		gap: 1rem;
		margin-bottom: 2rem;
		flex-wrap: wrap;
	}
	.search-input {
		flex: 2;
		min-width: 250px;
		padding: 0.8rem 1rem;
		border: 1px solid var(--card-border);
		border-radius: 4px;
		background: rgba(255, 255, 255, 0.03);
		color: var(--text-primary);
		font-family: var(--font-sans);
	}
	.filter-select {
		flex: 1;
		min-width: 200px;
		padding: 0.8rem 1rem;
		border: 1px solid var(--card-border);
		border-radius: 4px;
		background: var(--card-bg);
		color: var(--text-primary);
		font-family: var(--font-sans);
		cursor: pointer;
	}
	.search-input:focus,
	.filter-select:focus {
		outline: none;
		border-color: var(--accent-gold);
	}

	.loading,
	.empty-state {
		text-align: center;
		color: var(--text-secondary);
		padding: 4rem 0;
	}

	.table-container {
		overflow-x: auto;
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

	.date-col {
		color: var(--text-secondary);
		font-size: 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.time-stamp {
		font-size: 0.75rem;
		opacity: 0.7;
	}

	.customer-info {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.customer-info .name {
		font-size: 1rem;
		color: var(--text-primary);
	}
	.customer-info .link {
		color: var(--accent-gold);
		text-decoration: none;
		font-size: 0.9rem;
	}
	.customer-info .link:hover {
		text-decoration: underline;
	}
	.customer-info .phone {
		font-size: 0.85rem;
		color: var(--text-secondary);
	}

	.venue-cell {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.venue-tag {
		font-size: 0.95rem;
		font-weight: bold;
		color: var(--text-primary);
	}
	.id-tag {
		font-size: 0.75rem;
		color: var(--text-secondary);
	}

	.event-date-col {
		color: var(--text-primary);
		font-size: 0.95rem;
	}
	.calendar-icon {
		margin-right: 0.4rem;
		font-size: 1.1rem;
	}

	.delete-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		font-size: 0.85rem;
		transition: color 0.3s ease;
	}
	.delete-btn:hover {
		color: #e53935;
	}
</style>

