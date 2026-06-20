<script lang="ts">
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	let formName = $state('');
	let formBusiness = $state('');
	let formEmail = $state('');
	let formPhone = $state('');
	let formCity = $state('');
	let formCategory = $state('');
	let formExperience = $state('');
	let formMessage = $state('');
	let isSubmitting = $state(false);
	let isSubmitted = $state(false);

	const categories = [
		'Catering',
		'Photography & Videography',
		'Event Decoration',
		'Bridal & Party Makeup',
		'Car Rental',
		'Fusion & DJs / Music Band',
		'Event Coordinator',
		'Anchor / Emcee',
		'Venue / Auditorium',
		'Other'
	];

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!formName || !formEmail || !formCategory) {
			toast.show('Please fill all required fields.', 'error');
			return;
		}
		isSubmitting = true;
		try {
			await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
				name: formName,
				email: formEmail,
				phone: formPhone,
				message: `VENDOR INQUIRY\nBusiness: ${formBusiness}\nCategory: ${formCategory}\nCity: ${formCity}\nExperience: ${formExperience} years\n\n${formMessage}`
			});
			isSubmitted = true;
		} catch (err) {
			console.error(err);
			toast.show('Submission failed. Please try again.', 'error');
		}
		isSubmitting = false;
	}
</script>

<svelte:head>
	<title>Vendor Inquiry — Event Bright</title>
	<meta
		name="description"
		content="Partner with Event Bright as a vendor. Join our curated network of premium wedding service providers."
	/>
</svelte:head>

<div class="page-wrapper">
	<!-- Hero -->
	<div class="hero-bg">
		<div class="hero-overlay"></div>
		<div class="hero-content">
			<span class="eyebrow">JOIN OUR NETWORK</span>
			<h1>Vendor Partnership<br /><span class="gold">Inquiry</span></h1>
			<p>
				Become part of the Event Bright curated vendor ecosystem. We connect top-tier service
				providers with premium wedding clients across India.
			</p>
		</div>
	</div>

	<!-- Form Section -->
	<section class="form-section">
		{#if isSubmitted}
			<div class="success-card">
				<div class="success-icon">✓</div>
				<h2>Inquiry Received!</h2>
				<p>
					Thank you for your interest in partnering with Event Bright. Our team will review your
					profile and reach out within <strong>2–3 business days</strong>.
				</p>
				<a href="/" class="btn-primary">Back to Home</a>
			</div>
		{:else}
			<div class="form-container">
				<div class="form-header">
					<h2>Tell Us About Your Business</h2>
					<p>All fields marked * are required</p>
				</div>

				<form onsubmit={handleSubmit} class="inquiry-form">
					<div class="form-grid">
						<div class="input-group">
							<label for="v-name">Full Name *</label>
							<input
								id="v-name"
								type="text"
								bind:value={formName}
								placeholder="Your full name"
								required
							/>
						</div>
						<div class="input-group">
							<label for="v-business">Business / Brand Name</label>
							<input
								id="v-business"
								type="text"
								bind:value={formBusiness}
								placeholder="Your business name"
							/>
						</div>
					</div>

					<div class="form-grid">
						<div class="input-group">
							<label for="v-email">Email Address *</label>
							<input
								id="v-email"
								type="email"
								bind:value={formEmail}
								placeholder="you@example.com"
								required
							/>
						</div>
						<div class="input-group">
							<label for="v-phone">Phone Number</label>
							<input
								id="v-phone"
								type="tel"
								bind:value={formPhone}
								placeholder="+91 98XXX XXXXX"
							/>
						</div>
					</div>

					<div class="form-grid">
						<div class="input-group">
							<label for="v-category">Service Category *</label>
							<select id="v-category" bind:value={formCategory} required>
								<option value="">Select your category</option>
								{#each categories as cat}
									<option value={cat}>{cat}</option>
								{/each}
							</select>
						</div>
						<div class="input-group">
							<label for="v-city">Primary City of Operation</label>
							<input
								id="v-city"
								type="text"
								bind:value={formCity}
								placeholder="e.g. Kochi, Bangalore"
							/>
						</div>
					</div>

					<div class="input-group">
						<label for="v-exp">Years of Experience</label>
						<input
							id="v-exp"
							type="number"
							min="0"
							bind:value={formExperience}
							placeholder="e.g. 5"
						/>
					</div>

					<div class="input-group">
						<label for="v-msg">Tell Us More About Your Services</label>
						<textarea
							id="v-msg"
							bind:value={formMessage}
							rows="5"
							placeholder="Describe your services, portfolio highlights, pricing range, past events..."
						></textarea>
					</div>

					<button type="submit" class="btn-submit" disabled={isSubmitting}>
						{isSubmitting ? 'Submitting...' : 'Submit Vendor Inquiry →'}
					</button>
				</form>
			</div>
		{/if}
	</section>
</div>

<style>
	.page-wrapper {
		min-height: 100vh;
	}

	/* Hero */
	.hero-bg {
		position: relative;
		background-image:
			linear-gradient(135deg, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.7) 100%),
			url('https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1600&auto=format&fit=crop');
		background-size: cover;
		background-position: center;
		padding: 8rem 4rem 6rem;
		overflow: hidden;
	}
	.hero-bg::before {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 30% 50%, rgba(212, 175, 55, 0.08) 0%, transparent 60%);
	}
	.hero-content {
		position: relative;
		max-width: 700px;
	}
	.eyebrow {
		display: block;
		font-size: 0.7rem;
		letter-spacing: 4px;
		text-transform: uppercase;
		color: var(--accent-gold, #d4af37);
		margin-bottom: 1.5rem;
	}
	.hero-content h1 {
		font-family: var(--font-serif, Georgia, serif);
		font-size: 4rem;
		line-height: 1.1;
		color: #fff;
		margin-bottom: 1.5rem;
		font-weight: normal;
	}
	.gold {
		color: var(--accent-gold, #d4af37);
	}
	.hero-content p {
		color: rgba(255, 255, 255, 0.75);
		font-size: 1.1rem;
		line-height: 1.6;
		max-width: 550px;
	}

	/* Form Section */
	.form-section {
		max-width: 860px;
		margin: 0 auto;
		padding: 5rem 4rem;
	}

	/* Form Container */
	.form-container {
		background: var(--card-bg, #fff);
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 12px;
		padding: 3rem;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
	}
	.form-header {
		margin-bottom: 2.5rem;
	}
	.form-header h2 {
		font-size: 1.8rem;
		margin-bottom: 0.5rem;
		color: var(--text-primary, #111);
	}
	.form-header p {
		color: var(--text-secondary, #888);
		font-size: 0.9rem;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
	}
	.input-group {
		margin-bottom: 1.5rem;
	}
	.input-group label {
		display: block;
		font-size: 0.7rem;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		color: var(--text-secondary, #888);
		margin-bottom: 0.6rem;
		font-weight: 600;
	}
	.input-group input,
	.input-group select,
	.input-group textarea {
		width: 100%;
		background: transparent;
		border: none;
		border-bottom: 1.5px solid #b0aea8;
		padding: 0.75rem 0.5rem;
		color: var(--text-primary, #333);
		font-family: var(--font-sans, sans-serif);
		font-size: 0.95rem;
		outline: none;
		transition: border-color 0.3s ease;
		box-sizing: border-box;
	}
	.input-group textarea {
		border: 1.5px solid #b0aea8;
		border-radius: 6px;
		padding: 0.75rem;
		resize: vertical;
	}
	.input-group input:focus,
	.input-group select:focus,
	.input-group textarea:focus {
		border-color: var(--accent-gold, #d4af37);
	}
	.input-group input::placeholder,
	.input-group textarea::placeholder {
		color: #b0aea8;
	}
	.input-group select {
		appearance: none;
		cursor: pointer;
		background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
		background-repeat: no-repeat;
		background-position: right 0.5rem center;
		background-size: 1.1rem;
		padding-right: 2rem;
	}

	.btn-submit {
		width: 100%;
		padding: 1.1rem;
		background: var(--accent-gradient, linear-gradient(135deg, #d4af37, #b8962e));
		border: none;
		color: #fff;
		font-family: var(--font-sans, sans-serif);
		font-size: 0.9rem;
		font-weight: 700;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		border-radius: 4px;
		cursor: pointer;
		transition: opacity 0.3s ease, transform 0.2s ease;
		margin-top: 0.5rem;
	}
	.btn-submit:hover:not(:disabled) {
		opacity: 0.9;
		transform: translateY(-1px);
	}
	.btn-submit:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	/* Success Card */
	.success-card {
		background: var(--card-bg, #fff);
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 12px;
		padding: 4rem 3rem;
		text-align: center;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
	}
	.success-icon {
		width: 64px;
		height: 64px;
		background: var(--accent-gold, #d4af37);
		color: #fff;
		font-size: 1.8rem;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0 auto 1.5rem;
	}
	.success-card h2 {
		font-size: 2rem;
		margin-bottom: 1rem;
	}
	.success-card p {
		color: var(--text-secondary, #888);
		line-height: 1.6;
		margin-bottom: 2rem;
	}
	.btn-primary {
		display: inline-block;
		padding: 0.9rem 2.5rem;
		background: var(--accent-gradient, linear-gradient(135deg, #d4af37, #b8962e));
		color: #fff;
		text-decoration: none;
		font-weight: 700;
		letter-spacing: 1px;
		font-size: 0.85rem;
		text-transform: uppercase;
		border-radius: 4px;
		transition: opacity 0.2s;
	}
	.btn-primary:hover {
		opacity: 0.9;
	}



	@media (max-width: 1024px) {
		.form-section {
			padding: 3rem 2rem;
		}
		.hero-bg {
			padding: 6rem 2rem 4rem;
		}
		.hero-content h1 {
			font-size: 2.8rem;
		}
		.form-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 600px) {
		.hero-content h1 {
			font-size: 2rem;
		}
		.form-container {
			padding: 2rem 1.5rem;
		}
	}
</style>
