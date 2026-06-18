<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { 
		Mail, 
		Banknote, 
		Gem, 
		Shirt, 
		Users 
	} from 'lucide-svelte';
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	let showForm = $state(false);
	let formName = $state('');
	let formEmail = $state('');
	let formPhone = $state('');
	let formService = $state('');
	let formMessage = $state('');
	let isSubmitting = $state(false);

	async function submitForm(e: Event) {
		e.preventDefault();
		if (!formName || !formEmail) {
			toast.show('Please fill required fields.', 'error');
			return;
		}
		isSubmitting = true;
		try {
			await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
				name: formName,
				email: formEmail,
				phone: formPhone,
				message: 'Wedding Rental & Services Inquiry' + (formService ? ` - Service: ${formService}` : '') + `\n\n${formMessage}`
			});
			toast.show('Your inquiry has been successfully submitted!', 'success');
			showForm = false;
			formName = '';
			formEmail = '';
			formPhone = '';
			formService = '';
			formMessage = '';
		} catch (err) {
			console.error(err);
			toast.show('Failed to submit request.', 'error');
		}
		isSubmitting = false;
	}
</script>



<div class="services-container" in:fade={{ duration: 600 }}>
	<!-- Hero Section -->
	<section class="services-hero">
		<div class="hero-content" in:fly={{ y: 30, duration: 800, delay: 200 }}>
			<span class="eyebrow">SUPPLEMENTARY SERVICES</span>
			<h1>Wedding Rental & Services</h1>
			<p class="subtitle">Elevating your celebration with curated essential additions.</p>
			<div class="accent-line"></div>
		</div>
	</section>

	<!-- Content Section -->
	<section class="services-content" in:fly={{ y: 40, duration: 800, delay: 400 }}>
		<div class="services-grid">
			
			<div class="service-card">
				<div class="icon-wrapper">
					<Mail size={32} color="var(--accent-gold)" />
				</div>
				<h3>Invitation Cards</h3>
				<p>
					From traditional print to modern digital ecards, find the perfect design to announce your special day to friends and family in style.
				</p>
			</div>

			<div class="service-card">
				<div class="icon-wrapper">
					<Banknote size={32} color="var(--accent-gold)" />
				</div>
				<h3>Loan Assistance</h3>
				<p>
					Flexible wedding financing and loan options tailored for your budget, so you can celebrate without immediate financial stress.
				</p>
			</div>

			<div class="service-card">
				<div class="icon-wrapper">
					<Gem size={32} color="var(--accent-gold)" />
				</div>
				<h3>Jewellery</h3>
				<p>
					Exquisite collections of bridal and groom jewellery for purchase or rental, complementing your wedding attire perfectly.
				</p>
			</div>

			<div class="service-card">
				<div class="icon-wrapper">
					<Shirt size={32} color="var(--accent-gold)" />
				</div>
				<h3>Bride & Groom Dress Rental</h3>
				<p>
					Designer wedding gowns, traditional sarees, lehengas, and tailored suits available for rent to make you look your absolute best.
				</p>
			</div>

			<div class="service-card">
				<div class="icon-wrapper">
					<Users size={32} color="var(--accent-gold)" />
				</div>
				<h3>Group Dress Rental</h3>
				<p>
					Coordinated outfits and premium dress rentals for bridesmaids, groomsmen, and close family members for a unified theme.
				</p>
			</div>

		</div>

		<div style="text-align: center; margin-top: 4rem;">
			<button class="btn-primary" style="padding: 1rem 3rem; font-size: 1.1rem; border-radius: 4px; border: none; background: var(--accent-gradient); color: #fff; cursor: pointer; font-family: var(--font-sans); font-weight: bold; text-transform: uppercase; letter-spacing: 1px;" onclick={() => showForm = true}>
				Inquire Now
			</button>
		</div>
	</section>
</div>

{#if showForm}
	<div class="modal-overlay" onclick={() => showForm = false} in:fade={{duration: 200}}>
		<div class="modal" onclick={(e) => e.stopPropagation()} in:fly={{y: 20, duration: 300}}>
			<div class="modal-header">
				<h2>Service Inquiry</h2>
				<button class="close-btn" onclick={() => showForm = false}>×</button>
			</div>
			<form onsubmit={submitForm} class="inquiry-form">
				<div class="form-group">
					<label>Name *</label>
					<input type="text" bind:value={formName} required placeholder="Your Name" />
				</div>
				<div class="form-group">
					<label>Email *</label>
					<input type="email" bind:value={formEmail} required placeholder="Your Email" />
				</div>
				<div class="form-group">
					<label>Phone</label>
					<input type="tel" bind:value={formPhone} placeholder="Your Phone Number" />
				</div>
				<div class="form-group">
					<label>Service Interested In</label>
					<select bind:value={formService}>
						<option value="">General Inquiry</option>
						<option value="Invitation Cards">Invitation Cards</option>
						<option value="Loan Assistance">Loan Assistance</option>
						<option value="Jewellery">Jewellery</option>
						<option value="Bride & Groom Dress Rental">Bride & Groom Dress Rental</option>
						<option value="Group Dress Rental">Group Dress Rental</option>
					</select>
				</div>
				<div class="form-group">
					<label>Additional Details</label>
					<textarea bind:value={formMessage} rows="4" placeholder="Tell us more about your requirements..."></textarea>
				</div>
				<button type="submit" class="btn-primary submit-btn" disabled={isSubmitting}>
					{isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
				</button>
			</form>
		</div>
	</div>
{/if}

<style>
	.services-container {
		padding: 4rem 2rem;
		max-width: 1200px;
		margin: 0 auto;
		font-family: var(--font-sans);
		color: var(--text-primary);
	}

	.services-hero {
		text-align: center;
		padding: 4rem 2rem;
		background:
			linear-gradient(to bottom, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 100%),
			url('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=80')
				center/cover;
		color: #fff;
		border-radius: 20px;
		margin-bottom: 2rem;
	}
	.hero-content {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.eyebrow {
		font-size: 0.85rem;
		letter-spacing: 4px;
		color: var(--accent-gold);
		text-transform: uppercase;
		margin-bottom: 1rem;
		font-weight: bold;
	}
	.services-hero h1 {
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-family: var(--font-serif);
		margin: 0 0 1rem 0;
		color: #fff;
		line-height: 1.1;
	}
	.subtitle {
		font-size: 1.2rem;
		color: rgba(255, 255, 255, 0.9);
		margin-bottom: 2rem;
		font-weight: 500;
	}
	.accent-line {
		width: 60px;
		height: 3px;
		background: var(--accent-gradient);
		border-radius: 2px;
	}

	.services-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 2rem;
	}

	.services-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 2rem;
		width: 100%;
	}

	.service-card {
		background: #ffffff;
		padding: 3rem 2rem;
		border-radius: 16px;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
		border: 1px solid var(--card-border);
		text-align: center;
		transition: transform 0.3s ease, box-shadow 0.3s ease;
	}

	.service-card:hover {
		transform: translateY(-5px);
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
		border-color: rgba(212, 175, 55, 0.3);
	}

	.icon-wrapper {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 70px;
		height: 70px;
		background: rgba(212, 175, 55, 0.05);
		border-radius: 50%;
		margin-bottom: 1.5rem;
		border: 1px solid rgba(212, 175, 55, 0.2);
	}

	.service-card h3 {
		font-family: var(--font-serif);
		font-size: 1.4rem;
		color: var(--text-primary);
		margin-bottom: 1rem;
	}

	.service-card p {
		font-size: 1rem;
		line-height: 1.6;
		color: var(--text-secondary);
		margin: 0;
	}

	/* Modal Styles */
	.modal-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
	}
	.modal {
		background: var(--card-bg, #fff);
		width: 100%;
		max-width: 500px;
		border-radius: 12px;
		padding: 2.5rem;
		box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
		border: 1px solid var(--card-border, #eaeaea);
	}
	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 2rem;
	}
	.modal-header h2 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin: 0;
		font-size: 1.8rem;
	}
	.close-btn {
		background: transparent;
		border: none;
		font-size: 2rem;
		line-height: 1;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 0;
	}
	.inquiry-form {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.form-group label {
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 1px;
		color: var(--text-secondary);
	}
	.form-group input,
	.form-group select,
	.form-group textarea {
		width: 100%;
		padding: 0.8rem 1rem;
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 4px;
		background: transparent;
		color: var(--text-primary);
		font-family: var(--font-sans);
	}
	.form-group input:focus,
	.form-group select:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: var(--accent-gold);
	}
	.submit-btn {
		margin-top: 1rem;
		width: 100%;
		padding: 1rem;
		border: none;
		border-radius: 4px;
		background: var(--accent-gradient);
		color: #fff;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		cursor: pointer;
		transition: transform 0.2s ease;
	}
	.submit-btn:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}

	@media (max-width: 768px) {
		.services-container {
			padding: 6rem 1rem 3rem;
		}
		.services-grid {
			grid-template-columns: 1fr;
		}
		.modal {
			padding: 1.5rem;
		}
	}
</style>
