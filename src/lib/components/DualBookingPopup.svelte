<script lang="ts">
	import { onMount } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	let showPopup = $state(false);
	let showForm = $state(false);
	let showFloating = $state(false);

	let formName = $state('');
	let formEmail = $state('');
	let formPhone = $state('');
	let formMessage = $state('');
	let isSubmitting = $state(false);

	onMount(() => {
		const hasSeen = localStorage.getItem('has_seen_dual_booking');
		if (!hasSeen) {
			setTimeout(() => {
				if (!showPopup && !showForm) {
					showPopup = true;
					localStorage.setItem('has_seen_dual_booking', 'true');
				}
			}, 3000);
		} else {
			showFloating = true;
		}
	});

	function closePopup() {
		showPopup = false;
		showForm = false;
		showFloating = true;
	}

	function openFromFloating() {
		showPopup = true;
		showFloating = false;
	}

	function handleClaim() {
		showPopup = false;
		showForm = true;
	}

	function handleLearnMore() {
		// Just scroll to contact or open form with specific message
		showPopup = false;
		showForm = true;
	}

	async function submitOfferForm(e: Event) {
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
				message: 'Dual Booking Offer Claim\n\n' + formMessage
			});
			toast.show('Offer claimed successfully! Our team will contact you.', 'success');
			closePopup();
			formName = '';
			formEmail = '';
			formPhone = '';
			formMessage = '';
		} catch (err) {
			console.error(err);
			toast.show('Failed to submit offer claim.', 'error');
		}
		isSubmitting = false;
	}
</script>

{#if showFloating && !showPopup && !showForm}
	<button
		class="floating-gift-btn"
		onclick={openFromFloating}
		in:fade={{ duration: 200 }}
		out:fade={{ duration: 150 }}
		aria-label="Open Dual Booking Offer"
	>
		<span class="gift-icon">🎁</span>
		<span class="gift-text">Dual Booking Offer</span>
	</button>
{/if}

{#if showPopup}
	<div class="popup-overlay" in:fade={{ duration: 200 }}>
		<div class="popup-card" in:fly={{ y: 50, duration: 300 }}>
			<button class="close-btn" aria-label="Close" onclick={closePopup}>×</button>
			<h2>🎉 Exclusive Dual Booking Offer! 🎉</h2>
			<div class="popup-content">
				<p>
					If both the <strong>Bride's side</strong> and <strong>Groom's side</strong> book their wedding services through our platform, they will receive an <strong>additional exclusive discount</strong> on top of existing offers.
				</p>
				<p>
					Book together, save more, and make your wedding planning even more affordable!
				</p>
			</div>
			<div class="popup-actions">
				<button class="btn-outline" onclick={handleLearnMore}>Learn More</button>
				<button class="btn-primary" onclick={handleClaim}>Claim Offer</button>
			</div>
		</div>
	</div>
{/if}

{#if showForm}
	<div class="popup-overlay" in:fade={{ duration: 200 }}>
		<div class="popup-card form-mode" in:fly={{ y: 50, duration: 300 }}>
			<button class="close-btn" aria-label="Close" onclick={closePopup}>×</button>
			<h2>Claim Dual Booking Offer</h2>
			<form onsubmit={submitOfferForm} class="claim-form">
				<div class="form-group">
					<label>Name</label>
					<input type="text" bind:value={formName} required placeholder="Your Name" />
				</div>
				<div class="form-group">
					<label>Email</label>
					<input type="email" bind:value={formEmail} required placeholder="Your Email" />
				</div>
				<div class="form-group">
					<label>Phone</label>
					<input type="tel" bind:value={formPhone} placeholder="Your Phone Number" />
				</div>
				<div class="form-group">
					<label>Additional Details</label>
					<textarea bind:value={formMessage} rows="3" placeholder="Tell us about the Bride & Groom's requirements..."></textarea>
				</div>
				<button type="submit" class="btn-primary submit-btn" disabled={isSubmitting}>
					{isSubmitting ? 'Submitting...' : 'Submit Claim'}
				</button>
			</form>
		</div>
	</div>
{/if}

<style>
	.popup-overlay {
		position: fixed;
		bottom: 2rem;
		right: 2rem;
		z-index: 9999;
		display: flex;
		align-items: flex-end;
		justify-content: flex-end;
		pointer-events: none;
	}

	.popup-card {
		background: #ffffff;
		border: 1px solid var(--accent-gold);
		border-radius: 12px;
		padding: 2rem;
		width: 100%;
		max-width: 450px;
		box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
		pointer-events: auto;
		position: relative;
	}

	.close-btn {
		position: absolute;
		top: 10px;
		right: 15px;
		background: transparent;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: var(--text-secondary);
	}
	.close-btn:hover {
		color: var(--text-primary);
	}

	.popup-card h2 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin-top: 0;
		font-size: 1.5rem;
		text-align: center;
		margin-bottom: 1rem;
	}

	.popup-content p {
		font-size: 1rem;
		line-height: 1.5;
		color: var(--text-primary);
		margin-bottom: 1rem;
	}
	.popup-content strong {
		color: #000;
	}

	.popup-actions {
		display: flex;
		gap: 1rem;
		margin-top: 1.5rem;
	}
	.popup-actions button {
		flex: 1;
		padding: 0.8rem;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 1px;
		cursor: pointer;
	}
	.btn-outline {
		background: transparent;
		border: 1px solid var(--accent-gold);
		color: var(--accent-gold);
		border-radius: 4px;
	}
	.btn-outline:hover {
		background: rgba(212, 175, 55, 0.05);
	}
	.btn-primary {
		background: var(--accent-gradient);
		border: none;
		color: #fff;
		border-radius: 4px;
	}

	/* Form Mode */
	.claim-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.form-group label {
		font-size: 0.8rem;
		text-transform: uppercase;
		color: var(--text-secondary);
		letter-spacing: 1px;
	}
	.form-group input,
	.form-group textarea {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 4px;
		font-family: var(--font-sans);
	}
	.form-group input:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: var(--accent-gold);
	}
	.submit-btn {
		margin-top: 0.5rem;
		padding: 1rem;
	}

	@media (max-width: 600px) {
		.popup-overlay {
			bottom: 1rem;
			right: 1rem;
			left: 1rem;
			justify-content: center;
		}
		.popup-card {
			max-width: 100%;
		}
	}

	.floating-gift-btn {
		position: fixed;
		bottom: 2rem;
		right: 2rem;
		z-index: 9998;
		background: var(--accent-gradient, linear-gradient(135deg, #fcd34d 0%, #d4af37 100%));
		border: 1px solid rgba(212, 175, 55, 0.4);
		border-radius: 50px;
		padding: 0.8rem 1.5rem;
		color: #fff;
		font-weight: bold;
		font-family: var(--font-sans);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		box-shadow: 0 10px 25px var(--accent-glow, rgba(212, 175, 55, 0.4));
		cursor: pointer;
		transition: none;
		pointer-events: auto;
	}
	.floating-gift-btn:hover {
		transform: translateY(-5px) scale(1.05);
		box-shadow: 0 15px 30px var(--accent-glow, rgba(212, 175, 55, 0.6));
		background: var(--accent-gold-hover, #b5952f);
	}
	.floating-gift-btn:active {
		transform: translateY(-2px) scale(0.98);
	}
	.gift-icon {
		font-size: 1.3rem;
		animation: gift-shake 3s ease-in-out infinite;
		transform-origin: center;
	}
	@keyframes gift-shake {
		0%, 78%, 100% { transform: rotate(0deg); }
		82% { transform: rotate(-10deg); }
		86% { transform: rotate(10deg); }
		90% { transform: rotate(-7deg); }
		94% { transform: rotate(7deg); }
	}
	.gift-text {
		font-size: 0.9rem;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	@media (max-width: 600px) {
		.floating-gift-btn {
			bottom: 1.5rem;
			right: 1.5rem;
			padding: 0.6rem 1.2rem;
			width: 170px;
			justify-content: center;
			white-space: normal;
			line-height: 1.2;
		}
		.gift-text {
			font-size: 0.8rem;
		}
	}
</style>

