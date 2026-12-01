<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { ID, Query } from 'appwrite';
	import { toast } from '$lib/stores/toast';
	import BookingCalendar from '$lib/components/BookingCalendar.svelte';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Venues';

	let venues = $state<any[]>([]);
	let isLoading = $state(true);
	let isSaving = $state(false);

	// Search, Filter, Sort
	let searchQuery = $state('');
	let filterLocation = $state('all');
	let sortBy = $state('name'); // name, rating, events

	// Edit / Add Modal state
	let showModal = $state(false);
	let modalMode = $state<'add' | 'edit'>('add');
	let currentVenueId = $state('');

	// Form Fields
	let formName = $state('');
	let formLocation = $state('');
	let formImages = $state('');
	let formRating = $state('4.5');
	let formEventsHosted = $state('0');
	let formDiscount = $state('0%');
	let formStartingPrice = $state('');
	let formDescription = $state('');
	let formCapacity = $state('');
	let formParking = $state('');
	let formAcAvailable = $state('Fully Air-Conditioned');
	let formCateringPolicy = $state('');
	let formContactInfo = $state('');
	let formMapsLink = $state('');
	let formStatus = $state('Active');
	let formBookedDatesArr = $state<string[]>([]);

	let locations = $derived.by(() => {
		const locs = new Set(venues.map((v) => v.location));
		return ['all', ...Array.from(locs)];
	});

	let processedVenues = $derived.by(() => {
		let result = [...venues];

		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			result = result.filter(
				(v) => v.name.toLowerCase().includes(q) || v.location.toLowerCase().includes(q)
			);
		}

		if (filterLocation !== 'all') {
			result = result.filter((v) => v.location === filterLocation);
		}

		result.sort((a, b) => {
			if (sortBy === 'rating') {
				return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
			} else if (sortBy === 'events') {
				return parseInt(b.eventsHosted || '0') - parseInt(a.eventsHosted || '0');
			} else {
				return a.name.localeCompare(b.name);
			}
		});

		return result;
	});

	onMount(loadVenues);

	async function loadVenues() {
		isLoading = true;
		try {
			const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [Query.limit(100)]);
			venues = res.documents;
		} catch (e) {
			console.error(e);
			toast.show('Failed to fetch venues.', 'error');
		} finally {
			isLoading = false;
		}
	}

	function openAddModal() {
		modalMode = 'add';
		currentVenueId = '';
		formName = '';
		formLocation = '';
		formImages =
			'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80';
		formRating = '4.5';
		formEventsHosted = '0';
		formDiscount = '0%';
		formStartingPrice = '';
		formDescription = '';
		formCapacity = '';
		formParking = '';
		formAcAvailable = 'Fully Air-Conditioned';
		formCateringPolicy = '';
		formContactInfo = '';
		formMapsLink = '';
		formStatus = 'Active';
		formBookedDatesArr = [];
		showModal = true;
	}

	function openEditModal(venue: any) {
		modalMode = 'edit';
		currentVenueId = venue.$id;
		formName = venue.name || '';
		formLocation = venue.location || '';
		formImages = venue.images || '';
		formRating = venue.rating || '4.5';
		formEventsHosted = venue.eventsHosted || '0';
		formDiscount = venue.discount || '0%';
		formStartingPrice = venue.startingPrice || '';
		formDescription = venue.description || '';
		formCapacity = venue.capacity || '';
		formParking = venue.parking || '';
		formAcAvailable = venue.acAvailable || '';
		formCateringPolicy = venue.cateringPolicy || '';
		formContactInfo = venue.contactInfo || '';
		formMapsLink = venue.mapsLink || '';
		formStatus = venue.status || 'Active';
		formBookedDatesArr = venue.bookedDates
			? venue.bookedDates
					.split(',')
					.map((s: string) => s.trim())
					.filter(Boolean)
			: [];
		showModal = true;
	}

	async function saveVenue(e: Event) {
		e.preventDefault();
		if (!formName || !formLocation) {
			toast.show('Name and Location are required.', 'error');
			return;
		}

		isSaving = true;
		const payload = {
			name: formName,
			location: formLocation,
			images: formImages,
			rating: formRating,
			eventsHosted: formEventsHosted,
			discount: formDiscount,
			startingPrice: formStartingPrice,
			description: formDescription,
			capacity: formCapacity,
			parking: formParking,
			acAvailable: formAcAvailable,
			cateringPolicy: formCateringPolicy,
			contactInfo: formContactInfo,
			mapsLink: formMapsLink,
			status: formStatus,
			bookedDates: formBookedDatesArr.join(', ')
		};

		try {
			if (modalMode === 'add') {
				await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), payload);
				toast.show('Venue added successfully!', 'success');
			} else {
				await databases.updateDocument(DATABASE_ID, COLLECTION_ID, currentVenueId, payload);
				toast.show('Venue updated successfully!', 'success');
			}
			showModal = false;
			await loadVenues();
		} catch (e: any) {
			console.error(e);
			if (e.message && (e.message.includes('bookedDates') || e.message.includes('attribute'))) {
				console.warn(
					'bookedDates attribute seems to be missing in Appwrite database schema. Retrying save without bookedDates.'
				);
				// Retry without bookedDates attribute
				const { bookedDates, ...fallbackPayload } = payload;
				try {
					if (modalMode === 'add') {
						await databases.createDocument(
							DATABASE_ID,
							COLLECTION_ID,
							ID.unique(),
							fallbackPayload
						);
					} else {
						await databases.updateDocument(
							DATABASE_ID,
							COLLECTION_ID,
							currentVenueId,
							fallbackPayload
						);
					}
					toast.show(
						'Saved! Note: "bookedDates" attribute needs to be created in Appwrite.',
						'warning'
					);
					showModal = false;
					await loadVenues();
				} catch (retryErr) {
					console.error(retryErr);
					toast.show('Failed to save venue.', 'error');
				}
			} else {
				toast.show('Failed to save venue.', 'error');
			}
		} finally {
			isSaving = false;
		}
	}

	async function toggleStatus(venue: any) {
		const newStatus = venue.status === 'Active' ? 'Inactive' : 'Active';
		try {
			await databases.updateDocument(DATABASE_ID, COLLECTION_ID, venue.$id, {
				status: newStatus
			});
			toast.show(`Venue set to ${newStatus}`, 'success');
			await loadVenues();
		} catch (e) {
			console.error(e);
			toast.show('Failed to update status.', 'error');
		}
	}

	async function deleteVenue(id: string) {
		if (!confirm('Are you sure you want to permanently delete this venue?')) return;
		try {
			await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, id);
			toast.show('Venue deleted.', 'success');
			await loadVenues();
		} catch (e) {
			console.error(e);
			toast.show('Failed to delete venue.', 'error');
		}
	}
</script>

<div class="admin-venues-page">
	<div class="header-section">
		<div>
			<h1>Manage Venues</h1>
			<p class="subtitle">Search, filter, edit, and add premium banquet halls or event lawns.</p>
		</div>
		<button class="btn-primary add-btn" onclick={openAddModal}>+ ADD NEW VENUE</button>
	</div>

	<!-- Filters & Controls -->
	<div class="controls-panel">
		<div class="search-box">
			<input type="text" placeholder="Search venues..." bind:value={searchQuery} />
		</div>

		<div class="filter-actions">
			<select bind:value={filterLocation}>
				<option value="all">All Locations</option>
				{#each locations.filter((l) => l !== 'all') as loc}
					<option value={loc}>{loc}</option>
				{/each}
			</select>

			<select bind:value={sortBy}>
				<option value="name">Sort: Alphabetical</option>
				<option value="rating">Sort: Rating</option>
				<option value="events">Sort: Events Hosted</option>
			</select>
		</div>
	</div>

	<!-- Venues Table Card -->
	<div class="card table-card">
		{#if isLoading}
			<div class="loading">Loading elite venues...</div>
		{:else if processedVenues.length === 0}
			<div class="empty-state">No venues found.</div>
		{:else}
			<div class="table-container">
				<table>
					<thead>
						<tr>
							<th>Venue Info</th>
							<th>Location</th>
							<th>Rating / Events</th>
							<th>Discount</th>
							<th>Status</th>
							<th style="text-align: right;">Actions</th>
						</tr>
					</thead>
					<tbody>
						{#each processedVenues as venue}
							<tr class={venue.status === 'Inactive' ? 'row-inactive' : ''}>
								<td>
									<div class="venue-info-cell">
										<img
											src={venue.images
												? venue.images.split(',')[0].trim()
												: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=100&q=80'}
											alt={venue.name}
											class="row-thumb"
											onerror={(e) => {
												(e.currentTarget as HTMLImageElement).src =
													'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=100&q=80';
											}}
										/>
										<div>
											<strong class="venue-name-txt">{venue.name}</strong>
											<span class="venue-capacity-txt">Capacity: {venue.capacity || 'N/A'}</span>
										</div>
									</div>
								</td>
								<td class="location-txt">{venue.location}</td>
								<td>
									<div class="stats-txt">
										<span class="rating-badge">★ {venue.rating || 'N/A'}</span>
										<span class="events-count">{venue.eventsHosted || 0} Events</span>
									</div>
								</td>
								<td class="discount-txt">{venue.discount || '0%'}</td>
								<td>
									<button
										class="status-btn {venue.status === 'Inactive' ? 'inactive' : 'active'}"
										onclick={() => toggleStatus(venue)}
									>
										{venue.status || 'Active'}
									</button>
								</td>
								<td style="text-align: right;">
									<div class="actions-group">
										<button class="edit-btn" onclick={() => openEditModal(venue)}>✏️ Edit</button>
										<button class="delete-btn" onclick={() => deleteVenue(venue.$id)}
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

	<!-- Svelte Modal for Adding / Editing Venue -->
	{#if showModal}
		<div class="modal-overlay" data-lenis-prevent onclick={() => (showModal = false)}>
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="modal-card" onclick={(e) => e.stopPropagation()}>
				<div class="modal-header">
					<h2>{modalMode === 'add' ? 'Add New Venue' : 'Edit Venue'}</h2>
					<button class="close-modal" onclick={() => (showModal = false)}>&times;</button>
				</div>

				<form onsubmit={saveVenue}>
					<div class="form-grid">
						<div class="form-group span-2">
							<label>Venue Name *</label>
							<input
								type="text"
								bind:value={formName}
								placeholder="e.g. Arv Banquet & Convention"
								required
							/>
						</div>

						<div class="form-group">
							<label>Location *</label>
							<input type="text" bind:value={formLocation} placeholder="e.g. Thrissur" required />
						</div>

						<div class="form-group">
							<label>Capacity</label>
							<input type="text" bind:value={formCapacity} placeholder="e.g. 500 Guests" />
						</div>

						<div class="form-group span-2">
							<label>Images (Comma-separated URLs for gallery)</label>
							<textarea bind:value={formImages} placeholder="URL 1, URL 2..." rows="2"></textarea>
						</div>

						<div class="form-group">
							<label>Rating</label>
							<input type="text" bind:value={formRating} placeholder="e.g. 4.8" />
						</div>

						<div class="form-group">
							<label>Events Hosted</label>
							<input type="number" bind:value={formEventsHosted} placeholder="e.g. 15" />
						</div>

						<div class="form-group">
							<label>Discount</label>
							<input type="text" bind:value={formDiscount} placeholder="e.g. 10%" />
						</div>

						<div class="form-group">
							<label>Starting Price</label>
							<input type="text" bind:value={formStartingPrice} placeholder="e.g. ₹50,000 / day" />
						</div>

						<div class="form-group">
							<label>Parking Availability</label>
							<input type="text" bind:value={formParking} placeholder="e.g. Ample parking" />
						</div>

						<div class="form-group">
							<label>Air Conditioning</label>
							<input type="text" bind:value={formAcAvailable} placeholder="e.g. Fully AC" />
						</div>

						<div class="form-group">
							<label>Catering Policy</label>
							<input
								type="text"
								bind:value={formCateringPolicy}
								placeholder="e.g. Internal & External"
							/>
						</div>

						<div class="form-group">
							<label>Contact Info</label>
							<input type="text" bind:value={formContactInfo} placeholder="e.g. +91 99999..." />
						</div>

						<div class="form-group">
							<label>Google Maps Location Link</label>
							<input type="text" bind:value={formMapsLink} placeholder="Google Maps URL" />
						</div>

						<div class="form-group span-2">
							<label>Status</label>
							<select bind:value={formStatus}>
								<option value="Active">Active</option>
								<option value="Inactive">Inactive</option>
							</select>
						</div>

						<div class="form-group span-2">
							<label>Manage Blocked / Booked Dates</label>
							<p style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
								Click on dates to block or unblock them. Booked dates will appear as unavailable to
								users.
							</p>
							<div
								style="display: flex; justify-content: center; background: rgba(0,0,0,0.1); padding: 1.5rem; border-radius: 8px; border: 1px solid var(--card-border);"
							>
								<BookingCalendar bind:bookedDates={formBookedDatesArr} adminMode={true} />
							</div>
						</div>

						<div class="form-group span-2">
							<label>Venue Description</label>
							<textarea
								bind:value={formDescription}
								placeholder="Describe the venue details..."
								rows="3"
							></textarea>
						</div>
					</div>

					<div class="modal-footer">
						<button type="button" class="btn-cancel" onclick={() => (showModal = false)}
							>Cancel</button
						>
						<button type="submit" class="btn-primary" disabled={isSaving}>
							{isSaving ? 'Saving...' : 'Save Venue'}
						</button>
					</div>
				</form>
			</div>
		</div>
	{/if}
</div>

<style>
	.admin-venues-page {
		max-width: 1100px;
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

	/* Controls Panel */
	.controls-panel {
		display: flex;
		justify-content: space-between;
		gap: 2rem;
		margin-bottom: 2rem;
	}
	.search-box {
		flex: 1;
		max-width: 400px;
	}
	.search-box input {
		width: 100%;
		padding: 0.8rem 1.2rem;
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		border-radius: 4px;
		outline: none;
	}
	.search-box input:focus {
		border-color: var(--accent-gold);
	}

	.filter-actions {
		display: flex;
		gap: 1rem;
	}
	.filter-actions select {
		padding: 0.8rem 1.5rem;
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		border-radius: 4px;
		outline: none;
		cursor: pointer;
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

	.row-inactive {
		opacity: 0.6;
	}

	.venue-info-cell {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.row-thumb {
		width: 60px;
		height: 45px;
		object-fit: cover;
		border-radius: 4px;
		border: 1px solid var(--card-border);
	}
	.venue-name-txt {
		display: block;
		color: var(--text-primary);
		font-size: 1rem;
	}
	.venue-capacity-txt {
		font-size: 0.8rem;
		color: var(--text-secondary);
	}

	.location-txt {
		color: var(--text-secondary);
	}

	.stats-txt {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rating-badge {
		color: var(--accent-gold);
		font-weight: bold;
		font-size: 0.9rem;
	}
	.events-count {
		font-size: 0.8rem;
		color: var(--text-secondary);
	}

	.discount-txt {
		font-weight: bold;
		color: var(--accent-gold);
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

