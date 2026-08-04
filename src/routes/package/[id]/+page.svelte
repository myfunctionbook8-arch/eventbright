<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { toast } from '$lib/stores/toast';
	import { fade, fly } from 'svelte/transition';
	import { ID } from 'appwrite';

	let pkg = $state<any>(null);
	let v = $state<any>({});
	let isLoading = $state(true);
	let error = $state(false);

	// Consultation Modal State
	let showConsultationModal = $state(false);
	let consultName = $state('');
	let consultPhone = $state('');
	let consultEmail = $state('');
	let consultDate = $state('');
	let consultNotes = $state('');
	let isSubmittingConsult = $state(false);

	let activeTag = $state('All');
	let availableTags = $derived(['All', ...new Set((v.variations || []).map((vari: any) => vari.tag).filter(Boolean))] as string[]);
	let filteredVariations = $derived((v.variations || []).filter((vari: any) => activeTag === 'All' || vari.tag === activeTag));

	let showVariationModal = $state(false);
	let selectedVariation = $state<any>(null);

	onMount(async () => {
		try {
			const res = await databases.getDocument('6a28694e0011040384f9', 'Packages', $page.params.id as string);
			pkg = res;
			try {
				v = JSON.parse(pkg.vendors || '{}');
			} catch (e) {
				v = {};
			}
		} catch (e) {
			console.error(e);
			error = true;
		} finally {
			isLoading = false;
		}
	});

	async function submitConsultation(e: Event) {
		e.preventDefault();
		if (!consultName || !consultPhone || !consultEmail) {
			toast.show('Please fill in all required fields.', 'error');
			return;
		}

		isSubmittingConsult = true;
		try {
			const requirements = `━━━━━━━━━━━━━━━━━━━━━
📦 PACKAGE CONSULTATION
━━━━━━━━━━━━━━━━━━━━━
• Package: ${pkg.title}
• Price Range: ₹${pkg.price}
• Preferred Event Date: ${consultDate || 'Not specified'}

━━━━━━━━━━━━━━━━━━━━━
✍️ CLIENT NOTE
━━━━━━━━━━━━━━━━━━━━━
${consultNotes || 'No specific notes added.'}`;

			await databases.createDocument('6a28694e0011040384f9', 'Consultations', ID.unique(), {
				name: consultName,
				phone: consultPhone,
				email: consultEmail,
				address: 'Not provided (Package Consultation)',
				requirements: requirements,
				budgetTier: pkg.tierId || 'custom'
			});

			toast.show('Consultation booked! For immediate assistance, please contact +91 7592931000.', 'success');
			showConsultationModal = false;
			// Clear form
			consultName = '';
			consultPhone = '';
			consultEmail = '';
			consultDate = '';
			consultNotes = '';
		} catch (err) {
			console.error(err);
			toast.show('Failed to book consultation. Please try again.', 'error');
		} finally {
			isSubmittingConsult = false;
		}
	}
</script>

<svelte:head>
	<title>{pkg ? `${pkg.title} | EventBright` : 'Package Details'}</title>
</svelte:head>

<div class="page-container">
	{#if isLoading}
		<div class="loading-state">Loading package details...</div>
	{:else if error || !pkg}
		<div class="empty-state">
			<h1>Package Not Found</h1>
			<p>The package you are looking for does not exist or is no longer available.</p>
			<a href="/#packages" class="btn-primary" style="text-decoration: none; display: inline-block; margin-top: 2rem;">Return Home</a>
		</div>
	{:else}
		<section class="package-hero">
			<a href="/#packages" class="back-link">← Back to Packages</a>
			<span class="eyebrow">PACKAGE DETAILS</span>
			<h1>{pkg.title}</h1>
			<div class="price-tag">Starting from ₹ {pkg.price}</div>
			<div class="accent-line"></div>
		</section>

		<section class="package-content">
			<div class="main-description">
				<p>{v.description || 'No detailed description available.'}</p>
			</div>

			{#if v.variations && v.variations.length > 0}
				<div class="variations-section">
					<h2 class="section-title">Package Options</h2>

					{#if availableTags.length > 1}
						<div class="tags-filter">
							<select bind:value={activeTag} class="tag-dropdown">
								{#each availableTags as tag}
									<option value={tag}>{tag}</option>
								{/each}
							</select>
						</div>
					{/if}

					<div class="variations-grid">
						{#each filteredVariations as variation}
							<div class="variation-card">
								{#if variation.tag}
									<span class="variation-badge">{variation.tag}</span>
								{/if}
								<h3>{variation.title}</h3>
								<div class="var-price">{variation.price}</div>
								<p class="var-desc-short">{variation.description.substring(0, 80)}{variation.description.length > 80 ? '...' : ''}</p>
								
								<div style="display: flex; gap: 0.5rem; margin-top: auto;">
									<button class="btn-outline select-btn" onclick={() => {
										selectedVariation = variation;
										showVariationModal = true;
									}}>VIEW DETAILS</button>
									<button class="btn-primary select-btn" onclick={() => {
										consultNotes = `Interested specifically in: ${variation.title}\n\n`;
										showConsultationModal = true;
									}}>INQUIRE</button>
								</div>
							</div>
						{/each}
						{#if filteredVariations.length === 0}
							<div style="text-align: center; grid-column: 1 / -1; color: var(--text-secondary); padding: 3rem;">
								No options match the selected filter.
							</div>
						{/if}
					</div>
				</div>
			{/if}

			<div class="cta-section">
				<p>Ready to bring your vision to life? Connect with our expert planners today.</p>
				<button class="btn-primary large" onclick={() => showConsultationModal = true}>BOOK A CONSULTATION</button>
			</div>
		</section>

		{#if showConsultationModal}
			<div
				class="modal-overlay"
				data-lenis-prevent
				onclick={() => (showConsultationModal = false)}
				transition:fade={{ duration: 200 }}
			>
				<div class="modal-card" onclick={(e) => e.stopPropagation()} in:fly={{ y: 50, duration: 300 }}>
					<button
						class="close-modal"
						onclick={() => (showConsultationModal = false)}
						style="color: #000;">&times;</button
					>

					<div class="modal-header">
						<span class="eyebrow small">BOOK A CONSULTATION</span>
						<h2>{pkg.title}</h2>
						<p class="modal-subtitle">
							Submit your details to plan your luxury event with our expert architects.
						</p>
					</div>

					<form onsubmit={submitConsultation}>
						<div class="form-group">
							<label>Full Name *</label>
							<input
								type="text"
								bind:value={consultName}
								placeholder="Enter your full name"
								required
							/>
						</div>

						<div class="form-group">
							<label>Phone Number *</label>
							<input
								type="tel"
								bind:value={consultPhone}
								placeholder="Enter your phone number"
								required
							/>
						</div>

						<div class="form-group">
							<label>Email Address *</label>
							<input
								type="email"
								bind:value={consultEmail}
								placeholder="Enter your email"
								required
							/>
						</div>

						<div class="form-group">
							<label>Event Date (Optional)</label>
							<input
								type="date"
								bind:value={consultDate}
							/>
						</div>

						<div class="form-group" style="margin-bottom: 2rem;">
							<label>Notes / Custom Requests (Optional)</label>
							<textarea
								bind:value={consultNotes}
								placeholder="Describe any custom requirements or specify which variation you prefer..."
								rows="4"
							></textarea>
						</div>

						<div class="modal-footer">
							<button type="button" class="btn-cancel" onclick={() => (showConsultationModal = false)}>Cancel</button>
							<button type="submit" class="btn-primary" disabled={isSubmittingConsult}>
								{isSubmittingConsult ? 'Booking...' : 'Book Consultation'}
							</button>
						</div>
					</form>
				</div>
			</div>
		{/if}

		{#if showVariationModal && selectedVariation}
			<div
				class="modal-overlay"
				data-lenis-prevent
				onclick={() => (showVariationModal = false)}
				transition:fade={{ duration: 200 }}
			>
				<div class="modal-card" onclick={(e) => e.stopPropagation()} in:fly={{ y: 50, duration: 300 }}>
					<button
						class="close-modal"
						onclick={() => (showVariationModal = false)}
						style="color: #000;">&times;</button
					>

					<div class="modal-header">
						{#if selectedVariation.tag}
							<span class="eyebrow small">{selectedVariation.tag.toUpperCase()}</span>
						{/if}
						<h2>{selectedVariation.title}</h2>
						<div class="var-price" style="margin-bottom: 0;">{selectedVariation.price}</div>
					</div>

					<div style="padding: 0 1rem;">
						<p class="var-desc">{selectedVariation.description}</p>
					</div>

					<div class="modal-footer" style="margin-top: 2rem;">
						<button class="btn-primary" style="width: 100%;" onclick={() => {
							showVariationModal = false;
							consultNotes = `Interested specifically in: ${selectedVariation.title}\n\n`;
							showConsultationModal = true;
						}}>INQUIRE THIS OPTION</button>
					</div>
				</div>
			</div>
		{/if}
	{/if}
</div>

<style>
	.page-container {
		padding-top: 120px;
		min-height: 100vh;
		background: var(--bg-color);
	}

	section {
		padding: 2rem 4rem;
		max-width: 1400px;
		margin: 0 auto;
	}

	.loading-state, .empty-state {
		text-align: center;
		padding: 8rem 2rem;
		color: var(--text-secondary);
	}

	.empty-state h1 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-size: 3rem;
		margin-bottom: 1rem;
	}

	.package-hero {
		text-align: center;
		margin-bottom: 4rem;
	}

	.back-link {
		display: inline-block;
		color: var(--text-secondary);
		text-decoration: none;
		font-size: 0.9rem;
		margin-bottom: 2rem;
		transition: color 0.3s;
	}
	.back-link:hover {
		color: var(--accent-gold);
	}

	.eyebrow {
		font-size: 0.75rem;
		letter-spacing: 3px;
		text-transform: uppercase;
		color: var(--accent-gold);
		margin-bottom: 1rem;
		display: block;
	}
	.eyebrow.small {
		font-size: 0.65rem;
		letter-spacing: 2px;
	}

	.package-hero h1 {
		font-family: var(--font-serif);
		font-size: 4rem;
		color: var(--text-primary);
		margin: 0 0 1rem 0;
	}

	.price-tag {
		display: inline-block;
		background: rgba(212, 175, 55, 0.1);
		color: var(--accent-gold);
		padding: 0.8rem 2rem;
		border-radius: 30px;
		font-weight: bold;
		font-family: var(--font-sans);
		font-size: 1.2rem;
		margin-bottom: 2rem;
	}

	.accent-line {
		width: 80px;
		height: 2px;
		background-color: var(--card-border);
		margin: 0 auto;
	}

	.main-description {
		max-width: 900px;
		margin: 0 auto 4rem auto;
	}
	.main-description p {
		white-space: pre-wrap;
		line-height: 1.8;
		color: var(--text-secondary);
		font-size: 1.1rem;
		text-align: left;
	}

	.section-title {
		font-family: var(--font-serif);
		font-size: 2.5rem;
		color: var(--text-primary);
		text-align: center;
		margin-bottom: 3rem;
	}

	.variations-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
		gap: 2rem;
		margin-bottom: 6rem;
	}

	.variation-card {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid var(--card-border);
		border-radius: 12px;
		padding: 2.5rem;
		display: flex;
		flex-direction: column;
		position: relative;
		transition: transform 0.3s ease, border-color 0.3s ease;
	}
	.variation-card:hover {
		transform: translateY(-5px);
		border-color: rgba(212, 175, 55, 0.4);
	}

	.variation-card h3 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin: 0 0 0.5rem 0;
		font-size: 1.8rem;
	}

	.var-price {
		font-family: var(--font-sans);
		font-weight: bold;
		color: var(--text-primary);
		font-size: 1.3rem;
		margin-bottom: 1.5rem;
	}

	.var-desc {
		color: var(--text-secondary);
		font-size: 0.95rem;
		line-height: 1.6;
		margin: 0 0 2rem 0;
		white-space: pre-wrap;
		flex-grow: 1;
	}

	.var-desc-short {
		color: var(--text-secondary);
		font-size: 0.95rem;
		line-height: 1.6;
		margin: 0 0 2rem 0;
		flex-grow: 1;
	}

	.variation-badge {
		position: absolute;
		top: -10px;
		right: 20px;
		background: var(--accent-gold);
		color: #fff;
		font-size: 0.7rem;
		font-weight: bold;
		text-transform: uppercase;
		padding: 0.3rem 0.8rem;
		border-radius: 20px;
		letter-spacing: 1px;
		box-shadow: 0 2px 10px rgba(212,175,55,0.3);
	}

	.tags-filter {
		display: flex;
		gap: 1rem;
		justify-content: center;
		margin-bottom: 3rem;
		flex-wrap: wrap;
	}

	.tag-dropdown {
		background: var(--bg-color);
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		padding: 0.8rem 2rem;
		border-radius: 4px;
		font-size: 1rem;
		cursor: pointer;
		font-family: var(--font-sans);
		width: 100%;
		max-width: 300px;
		appearance: none;
		background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23b0aea8%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
		background-repeat: no-repeat;
		background-position: right 1rem top 50%;
		background-size: 0.65rem auto;
	}
	.tag-dropdown:focus {
		outline: none;
		border-color: var(--accent-gold);
	}

	.select-btn {
		width: 100%;
	}

	.cta-section {
		text-align: center;
		padding: 4rem 0;
		border-top: 1px solid var(--card-border);
	}
	.cta-section p {
		color: var(--text-secondary);
		font-size: 1.1rem;
		margin-bottom: 2rem;
	}

	.btn-outline {
		padding: 1rem 2rem;
		letter-spacing: 1px;
		font-size: 0.8rem;
		background: transparent;
		border: 1px solid var(--card-border);
		color: var(--text-primary);
		cursor: pointer;
		transition: all 0.3s ease;
		border-radius: 4px;
		text-transform: uppercase;
		font-weight: bold;
	}
	.btn-outline:hover {
		border-color: var(--accent-gold);
		color: var(--accent-gold);
	}

	.btn-primary {
		padding: 1rem 2rem;
		letter-spacing: 1px;
		font-size: 0.8rem;
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		cursor: pointer;
		border-radius: 4px;
		font-weight: bold;
		box-shadow: 0 4px 15px var(--accent-glow);
		transition: all 0.3s ease;
		text-transform: uppercase;
	}
	.btn-primary:hover {
		background: var(--accent-gold-hover);
		transform: translateY(-2px);
	}
	.btn-primary.large {
		padding: 1.2rem 3rem;
		font-size: 1rem;
	}
	.btn-primary:disabled {
		opacity: 0.7;
		cursor: not-allowed;
		transform: none;
	}

	/* Modal Styles */
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.8);
		backdrop-filter: blur(8px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 2rem 1rem;
	}
	.modal-card {
		background: #ffffff;
		border-radius: 12px;
		padding: 3rem;
		width: 100%;
		max-width: 600px;
		position: relative;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
		max-height: 90vh;
		overflow-y: auto;
	}
	.close-modal {
		position: absolute;
		top: 1.5rem;
		right: 1.5rem;
		background: transparent;
		border: none;
		font-size: 2rem;
		cursor: pointer;
		line-height: 1;
		padding: 0;
	}
	.modal-header {
		text-align: center;
		margin-bottom: 2rem;
		border-bottom: 1px solid rgba(0,0,0,0.1);
		padding-bottom: 1.5rem;
	}
	.modal-header h2 {
		font-family: var(--font-serif);
		font-size: 2rem;
		color: #000;
		margin: 0.5rem 0;
	}
	.modal-subtitle {
		color: #666;
		font-size: 0.9rem;
		margin: 0;
	}
	
	.form-group {
		margin-bottom: 1.25rem;
	}
	.form-group label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
		text-transform: uppercase;
		color: #666;
		letter-spacing: 1px;
	}
	.form-group input, .form-group textarea {
		width: 100%;
		padding: 0.8rem 1rem;
		border: 1px solid #ccc;
		border-radius: 4px;
		font-family: var(--font-sans);
		color: #000;
		background: #fff;
	}
	.form-group textarea {
		resize: vertical;
	}

	.modal-footer {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
		border-top: 1px solid rgba(0,0,0,0.1);
		padding-top: 1.5rem;
	}
	.btn-cancel {
		padding: 0.8rem 1.5rem;
		background: transparent;
		border: 1px solid #ccc;
		border-radius: 4px;
		cursor: pointer;
		color: #000;
		font-weight: bold;
	}

	@media (max-width: 768px) {
		section {
			padding: 2rem;
		}
		.package-hero h1 {
			font-size: 3rem;
		}
		.variations-grid {
			grid-template-columns: 1fr;
		}
		.modal-card {
			padding: 2rem;
		}
	}
</style>
