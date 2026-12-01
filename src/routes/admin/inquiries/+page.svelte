<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { Query } from 'appwrite';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Contacts';

	let inquiries = $state<any[]>([]);
	let isLoading = $state(true);

	let searchQuery = $state('');
	let filterType = $state('All');
	let sortBy = $state('date_desc');

	let filteredInquiries = $derived(
		inquiries
			.filter((inq) => {
				const q = searchQuery.toLowerCase();
				const matchesSearch =
					q === '' ||
					(inq.name || '').toLowerCase().includes(q) ||
					(inq.email || '').toLowerCase().includes(q) ||
					(inq.message || '').toLowerCase().includes(q);

				let type = 'General';
				if (inq.inqType === 'Instant Package Inquiries') type = 'Package';
				if (inq.message && inq.message.includes('Franchise/Investor')) type = 'Investor';
				if (inq.message && inq.message.startsWith('VENDOR INQUIRY')) type = 'Vendor';
				if (inq.message && inq.message.startsWith('INVESTOR / FRANCHISE INQUIRY')) type = 'Investor';

				const matchesType = filterType === 'All' || type === filterType;

				return matchesSearch && matchesType;
			})
			.sort((a, b) => {
				const timeA = new Date(a.$createdAt).getTime();
				const timeB = new Date(b.$createdAt).getTime();
				if (sortBy === 'date_desc') return timeB - timeA;
				if (sortBy === 'date_asc') return timeA - timeB;
				if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
				return 0;
			})
	);

	onMount(async () => {
		try {
			const contactsRes = databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
				Query.orderDesc('$createdAt'),
				Query.limit(50)
			]);
			const packageRes = databases
				.listDocuments(DATABASE_ID, 'PackageInquiries', [
					Query.orderDesc('$createdAt'),
					Query.limit(50)
				])
				.catch(() => ({ documents: [] })); // fallback if collection not ready

			const [contactsData, packageData] = await Promise.all([contactsRes, packageRes]);

			let allInqs = [
				...contactsData.documents.map((d) => ({ ...d, inqType: 'General' })),
				...packageData.documents.map((d) => ({
					...d,
					inqType: 'Instant Package Inquiries',
					message: `Package Tier: ${d.tierId?.toUpperCase() || 'N/A'}\nVendor: ${d.vendorName || 'N/A'}\n\nUser Message: ${d.message || 'No additional message.'}`
				}))
			];

			allInqs.sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
			inquiries = allInqs;
		} catch (e) {
			console.error(e);
		}
		isLoading = false;
	});
</script>

<div class="admin-page">
	<div class="header">
		<h1>Inquiries & Investors</h1>
		<p class="subtitle">Manage leads from the Franchise platform and standard contact form.</p>
	</div>

	<div class="controls-panel">
		<input
			type="text"
			placeholder="🔍 Search by name, email, or message..."
			bind:value={searchQuery}
			class="search-input"
		/>
		<select bind:value={filterType} class="filter-select">
			<option value="All">All Inquiry Types</option>
			<option value="General">General</option>
			<option value="Package">Instant Package</option>
			<option value="Vendor">Vendor Inquiry</option>
			<option value="Investor">Investor / Franchise</option>
		</select>
		<select bind:value={sortBy} class="filter-select">
			<option value="date_desc">Sort: Newest First</option>
			<option value="date_asc">Sort: Oldest First</option>
			<option value="name">Sort: Name (A-Z)</option>
		</select>
	</div>

	<div class="card">
		{#if isLoading}
			<div class="loading">Loading inquiries...</div>
		{:else if filteredInquiries.length === 0}
			<div class="empty-state">No inquiries match your search.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Date</th>
							<th>Name</th>
							<th>Contact</th>
							<th>Message / Inquiry Type</th>
						</tr>
					</thead>
					<tbody>
						{#each filteredInquiries as inquiry}
							<tr>
								<td class="date-col">
								<div>{new Date(inquiry.$createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
								<div class="time-sub">{new Date(inquiry.$createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}</div>
							</td>
								<td class="name-col">{inquiry.name}</td>
								<td>
									<div class="contact-info">
										<a href="mailto:{inquiry.email}">{inquiry.email}</a>
										{#if inquiry.phone}
											<span>{inquiry.phone}</span>
										{/if}
									</div>
								</td>
								<td class="message-col">
									{#if inquiry.inqType === 'Instant Package Inquiries'}
										<span class="badge package">Instant Package</span>
									{:else if inquiry.message && inquiry.message.startsWith('VENDOR INQUIRY')}
										<span class="badge vendor">🤝 Vendor Inquiry</span>
									{:else if inquiry.message && (inquiry.message.startsWith('INVESTOR / FRANCHISE INQUIRY') || inquiry.message.includes('Franchise/Investor'))}
										<span class="badge investor">💼 Investor / Franchise</span>
									{:else if inquiry.message && inquiry.message.startsWith('Dual Booking')}
										<span class="badge dual">💍 Dual Booking</span>
									{/if}
									<div class="msg-text">{inquiry.message}</div>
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
	.admin-page {
		padding: 2rem;
	}
	.header {
		margin-bottom: 2rem;
	}
	.header h1 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-size: 2.5rem;
		margin-bottom: 0.5rem;
	}
	.subtitle {
		color: var(--text-secondary);
	}
	.card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 2rem;
	}

	.loading,
	.empty-state {
		text-align: center;
		color: var(--text-secondary);
		padding: 3rem 0;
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
		min-width: 150px;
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

	.table-container {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		text-align: left;
	}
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

	.date-col {
		color: var(--text-secondary);
		font-size: 0.9rem;
		white-space: nowrap;
	}
	.time-sub {
		font-size: 0.78rem;
		color: var(--accent-gold);
		opacity: 0.8;
		margin-top: 0.2rem;
	}
	.name-col {
		font-weight: bold;
		color: var(--text-primary);
	}
	.contact-info {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.9rem;
	}
	.contact-info a {
		color: var(--accent-gold);
		text-decoration: none;
	}
	.contact-info a:hover {
		text-decoration: underline;
	}
	.contact-info span {
		color: var(--text-secondary);
	}

	.message-col {
		max-width: 400px;
	}
	.msg-text {
		font-size: 0.9rem;
		color: var(--text-secondary);
		line-height: 1.5;
		margin-top: 0.5rem;
		white-space: pre-wrap;
	}

	.badge {
		display: inline-block;
		padding: 0.2rem 0.5rem;
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		margin-bottom: 0.5rem;
	}
	.badge.investor {
		background: rgba(212, 175, 55, 0.2);
		color: var(--accent-gold);
		border: 1px solid var(--accent-gold);
	}
	.badge.package {
		background: rgba(46, 125, 50, 0.2);
		color: #4caf50;
		border: 1px solid #4caf50;
	}
	.badge.vendor {
		background: rgba(59, 130, 246, 0.15);
		color: #60a5fa;
		border: 1px solid #60a5fa;
	}
	.badge.dual {
		background: rgba(236, 72, 153, 0.15);
		color: #f472b6;
		border: 1px solid #f472b6;
	}
</style>

