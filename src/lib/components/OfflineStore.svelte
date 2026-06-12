<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
	import { toast } from '$lib/stores/toast';
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';

	let storeCards: HTMLElement[] = [];
	let showConsultModal = $state(false);
	let selectedCategory = $state('');
	let showCrockeryCatalog = $state(false);

	let formName = $state('');
	let formEmail = $state('');
	let formPhone = $state('');
	let formMessage = $state('');
	let isSubmitting = $state(false);

	const crockeryItems = [
		{
			name: 'Plates',
			desc: 'Premium ceramic and porcelain plating for a refined dining aesthetic.',
			img: '/carbo/carbo_plates_1780811843278.png'
		},
		{
			name: 'Glasses',
			desc: 'Crystal stemware and elegant tumblers for every beverage service.',
			img: '/carbo/carbo_glasses_1780811855374.png'
		},
		{
			name: 'Spoons',
			desc: 'Polished silverware spoons to complement your tablescape.',
			img: '/carbo/carbo_spoons_1780811864624.png'
		},
		{
			name: 'Forks',
			desc: 'Exquisite, weighty forks designed for both aesthetics and ergonomics.',
			img: '/carbo/carbo_forks_1780811877733.png'
		},
		{
			name: 'Bowls',
			desc: 'Versatile, high-end bowls for soups, salads, and luxury desserts.',
			img: '/carbo/carbo_bowls_1780811891130.png'
		},
		{
			name: 'Chafing Dishes',
			desc: 'Professional-grade chafing dishes to maintain optimal temperature with elegance.',
			img: '/carbo/carbo_chafing_1780811905636.png'
		},
		{
			name: 'Serving Trays',
			desc: 'Sleek, modern serving trays for seamless tableside service and presentation.',
			img: '/carbo/carbo_trays_1780811918092.png'
		}
	];

	function openConsult(category: string) {
		selectedCategory = category;
		formMessage = `Hi, I am interested in consulting for ${category}.`;
		showConsultModal = true;
	}

	async function submitConsultation() {
		if (!formName || !formEmail || !formPhone) {
			toast.show('Please fill in all required fields.', 'error');
			return;
		}
		isSubmitting = true;
		try {
			await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
				name: formName,
				email: formEmail,
				phone: formPhone,
				message: `Offline Store Consultation request for: ${selectedCategory}. Notes: ${formMessage}`
			});
			toast.show('Consultation request submitted successfully!', 'success');
			showConsultModal = false;
			formName = '';
			formEmail = '';
			formPhone = '';
			formMessage = '';
		} catch (e) {
			console.error(e);
			toast.show('Failed to submit consultation request.', 'error');
		}
		isSubmitting = false;
	}

	function toggleCrockery() {
		showCrockeryCatalog = !showCrockeryCatalog;
		setTimeout(() => {
			ScrollTrigger.refresh();
			if (showCrockeryCatalog) {
				document.getElementById('crockery-catalog-section')?.scrollIntoView({ behavior: 'smooth' });
				gsap.fromTo(
					'.catalog-item',
					{ y: 30, opacity: 0 },
					{ y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
				);
			}
		}, 150);
	}

	onMount(() => {
		if (typeof window !== 'undefined') {
			gsap.registerPlugin(ScrollTrigger);

			gsap.fromTo(
				'.offline-store-section .section-header > *',
				{ y: 30, opacity: 0 },
				{
					y: 0,
					opacity: 1,
					duration: 0.8,
					stagger: 0.2,
					ease: 'power3.out',
					scrollTrigger: {
						trigger: '.offline-store-section',
						start: 'top 85%'
					}
				}
			);

			gsap.fromTo(
				storeCards,
				{ y: 50, opacity: 0 },
				{
					y: 0,
					opacity: 1,
					duration: 0.8,
					stagger: 0.15,
					ease: 'power3.out',
					scrollTrigger: {
						trigger: '.store-grid',
						start: 'top 80%'
					}
				}
			);
		}
	});
</script>

<div class="offline-store-wrapper" id="offline-store">
	<section class="offline-store-section">
		<div class="section-header center">
			<span class="eyebrow">EXCLUSIVE HUB</span>
			<h2>Our <span class="gold-text">Offline Store</span></h2>
			<p>
				Explore our bespoke event assets, elite photography setups, and premium catering inventories
				curated for grand celebrations.
			</p>
		</div>

		<div class="store-grid">
			<!-- Card 1: Event Rentals -->
			<div class="store-card" bind:this={storeCards[0]}>
				<div
					class="card-img"
					style="background-image: url('https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=800&auto=format&fit=crop');"
				>
					<div class="card-badge">Event Rentals</div>
				</div>
				<div class="card-content">
					<h3>Celebration Rentals</h3>
					<p>
						Whimsical birthday party decors, specialized kids seating, custom props, and balloon
						setups tailored for premium indoor and outdoor events.
					</p>
					<div class="card-actions">
						<button
							class="btn-primary"
							onclick={() => openConsult('Birthday Party & Event Rentals')}>Consult Now</button
						>
					</div>
				</div>
			</div>

			<!-- Card 2: Photography -->
			<div class="store-card" bind:this={storeCards[1]}>
				<div
					class="card-img"
					style="background-image: url('https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?q=80&w=800&auto=format&fit=crop');"
				>
					<div class="card-badge">Photography</div>
				</div>
				<div class="card-content">
					<h3>Visual Chronicles</h3>
					<p>
						Bespoke baby photoshoot sessions and complete studio setups. Access professional
						lighting, themed backdrops, and creative child prop designs.
					</p>
					<div class="card-actions">
						<button
							class="btn-primary"
							onclick={() => openConsult('Baby Photoshoot & Studio Setup')}>Consult Now</button
						>
					</div>
				</div>
			</div>

			<!-- Card 3: Carvo Crockery -->
			<div class="store-card" bind:this={storeCards[2]}>
				<div class="card-img" style="background-image: url('/carbo/carbo_hero_1780811830028.png');">
					<div class="card-badge">Carvo Supply</div>
				</div>
				<div class="card-content">
					<h3>Carvo Rentals</h3>
					<p>
						India's leading supplier of premium flatware and crockery. Currently partnering and
						supplying high-end items to 50+ elite caterers.
					</p>
					<div class="card-actions double">
						<button class="btn-primary" onclick={() => openConsult('Carvo Crockery Rentals')}
							>Consult Now</button
						>
						<button class="btn-outline" onclick={toggleCrockery}>
							{showCrockeryCatalog ? 'Hide Catalog' : 'View Catalog'}
						</button>
					</div>
				</div>
			</div>
		</div>

		{#if showCrockeryCatalog}
			<div class="crockery-catalog" id="crockery-catalog-section">
				<div class="section-header center">
					<span class="eyebrow">THE COLLECTION</span>
					<h3>Crockery & Borrowed Items</h3>
					<p>Curated list of premium glass and tableware supplied to our catering partners.</p>
				</div>

				<div class="catalog-grid">
					{#each crockeryItems as item}
						<div class="catalog-item">
							<div class="item-img" style="background-image: url('{item.img}');"></div>
							<div class="item-info">
								<h4>{item.name}</h4>
								<p>{item.desc}</p>
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</section>
</div>

{#if showConsultModal}
	<div class="modal-backdrop" onclick={() => (showConsultModal = false)} role="presentation">
		<div class="modal-content" onclick={(e) => e.stopPropagation()} role="presentation">
			<button class="close-btn" onclick={() => (showConsultModal = false)}>×</button>
			<h2>Offline Store Inquiry</h2>
			<p class="modal-sub">
				Let us coordinate your rentals or photoshoot. Please submit your request below.
			</p>

			<div class="form-group">
				<label for="offline-fullname">Full Name *</label>
				<input
					id="offline-fullname"
					type="text"
					bind:value={formName}
					placeholder="Jane Doe"
					required
				/>
			</div>
			<div class="form-group">
				<label for="offline-email">Email Address *</label>
				<input
					id="offline-email"
					type="email"
					bind:value={formEmail}
					placeholder="jane@example.com"
					required
				/>
			</div>
			<div class="form-group">
				<label for="offline-phone">Phone Number *</label>
				<input
					id="offline-phone"
					type="tel"
					bind:value={formPhone}
					placeholder="+91 ..."
					required
				/>
			</div>
			<div class="form-group">
				<label for="offline-category">Service Category</label>
				<input
					id="offline-category"
					type="text"
					value={selectedCategory}
					disabled
					class="disabled-input"
				/>
			</div>
			<div class="form-group">
				<label for="offline-message">Requirements / Notes</label>
				<textarea
					id="offline-message"
					bind:value={formMessage}
					placeholder="Describe your exact needs..."
					rows="3"
				></textarea>
			</div>

			<button
				class="btn-primary"
				style="width: 100%; margin-top: 1rem;"
				onclick={submitConsultation}
				disabled={isSubmitting}
			>
				{isSubmitting ? 'SUBMITTING...' : 'SUBMIT INQUIRY'}
			</button>
		</div>
	</div>
{/if}

<style>
	.offline-store-wrapper {
		background-color: var(--bg-color);
		padding: 4rem 0;
	}
	.offline-store-section {
		max-width: 1400px;
		margin: 0 auto;
		padding: 0 4rem;
	}

	.section-header {
		margin-bottom: 4rem;
	}
	.section-header.center {
		text-align: center;
	}
	.section-header h2 {
		font-size: 3rem;
		margin-bottom: 1rem;
		line-height: 1.2;
		color: var(--text-primary);
	}
	.section-header h3 {
		font-size: 2rem;
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	.section-header p {
		color: var(--text-secondary);
		max-width: 650px;
		line-height: 1.6;
		margin: 0 auto;
		font-size: 1.1rem;
	}

	.eyebrow {
		font-size: 0.75rem;
		letter-spacing: 3px;
		text-transform: uppercase;
		color: var(--accent-gold);
		display: block;
		margin-bottom: 0.5rem;
	}

	.gold-text {
		color: var(--accent-gold);
		font-style: italic;
	}

	/* Store Grid */
	.store-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 2.5rem;
		margin-bottom: 4rem;
	}

	@media (max-width: 1024px) {
		.store-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	@media (max-width: 768px) {
		.store-grid {
			grid-template-columns: 1fr;
		}
		.offline-store-section {
			padding: 0 1.5rem;
		}
	}

	.store-card {
		background-color: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 6px;
		overflow: hidden;
		transition:
			transform 0.3s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
		display: flex;
		flex-direction: column;
		height: 100%;
	}
	.store-card:hover {
		transform: translateY(-8px);
		border-color: var(--accent-gold);
		box-shadow: 0 15px 30px rgba(0, 0, 0, 0.25);
	}

	.card-img {
		height: 220px;
		background-size: cover;
		background-position: center;
		position: relative;
		border-bottom: 1px solid var(--card-border);
	}

	.card-badge {
		position: absolute;
		top: 1rem;
		left: 1rem;
		background: rgba(0, 0, 0, 0.75);
		color: var(--accent-gold);
		padding: 0.4rem 0.8rem;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 1px;
		text-transform: uppercase;
		border: 1px solid var(--accent-gold);
		border-radius: 2px;
		backdrop-filter: blur(4px);
	}

	.card-content {
		padding: 2rem;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		justify-content: space-between;
	}

	.card-content h3 {
		font-size: 1.5rem;
		margin-bottom: 1rem;
		color: var(--text-primary);
		letter-spacing: 0.5px;
	}

	.card-content p {
		color: var(--text-secondary);
		line-height: 1.6;
		font-size: 0.95rem;
		margin-bottom: 2rem;
		flex-grow: 1;
	}

	.card-actions {
		display: flex;
		gap: 1rem;
	}
	.card-actions.double {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
	}
	.card-actions button {
		width: 100%;
		padding: 0.75rem 1rem;
		font-size: 0.85rem;
		letter-spacing: 1px;
		text-transform: uppercase;
	}

	/* Crockery Catalog */
	.crockery-catalog {
		margin-top: 6rem;
		border-top: 1px solid var(--card-border);
		padding-top: 6rem;
	}

	.catalog-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 2rem;
	}

	.catalog-item {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 4px;
		overflow: hidden;
		transition:
			transform 0.3s ease,
			border-color 0.3s ease;
	}
	.catalog-item:hover {
		transform: translateY(-5px);
		border-color: var(--accent-gold);
	}

	.item-img {
		height: 180px;
		background-size: cover;
		background-position: center;
		border-bottom: 1px solid var(--card-border);
	}

	.item-info {
		padding: 1.5rem;
	}

	.item-info h4 {
		font-size: 1.2rem;
		color: var(--accent-gold);
		margin-bottom: 0.5rem;
		letter-spacing: 0.5px;
	}

	.item-info p {
		color: var(--text-secondary);
		font-size: 0.85rem;
		line-height: 1.5;
	}

	/* Modal styling */
	.modal-backdrop {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.85);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		backdrop-filter: blur(6px);
	}

	.modal-content {
		background: var(--bg-color);
		border: 1px solid var(--accent-gold);
		padding: 2.5rem;
		border-radius: 8px;
		max-width: 500px;
		width: 90%;
		position: relative;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
		color: var(--text-primary);
	}

	.close-btn {
		position: absolute;
		top: 1.25rem;
		right: 1.25rem;
		background: none;
		border: none;
		color: var(--text-secondary);
		font-size: 1.5rem;
		cursor: pointer;
		transition: color 0.3s ease;
	}
	.close-btn:hover {
		color: var(--accent-gold);
	}

	.modal-sub {
		color: var(--text-secondary);
		margin-bottom: 2rem;
		font-size: 0.9rem;
		line-height: 1.5;
	}

	.form-group {
		margin-bottom: 1.25rem;
	}
	.form-group label {
		display: block;
		margin-bottom: 0.4rem;
		font-size: 0.8rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		color: var(--text-secondary);
	}
	.form-group input,
	.form-group textarea {
		width: 100%;
		padding: 0.85rem 1rem;
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid var(--card-border);
		border-radius: 4px;
		color: var(--text-primary);
		font-family: var(--font-sans);
		font-size: 0.95rem;
	}
	.form-group input:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: var(--accent-gold);
	}
	.form-group input.disabled-input {
		background: rgba(255, 255, 255, 0.05);
		border-color: var(--card-border);
		color: var(--accent-gold);
		font-weight: 500;
	}
</style>
