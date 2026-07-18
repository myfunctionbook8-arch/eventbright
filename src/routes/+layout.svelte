<script lang="ts">
	import '../app.css';

	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
	import { client, databases } from '$lib/appwrite';
	import { page } from '$app/stores';
	import { afterNavigate } from '$app/navigation';
	import Toast from '$lib/components/Toast.svelte';
	import PageLoader from '$lib/components/PageLoader.svelte';
	import DualBookingPopup from '$lib/components/DualBookingPopup.svelte';

	let { children } = $props();
	let globalPhone = $state('+91 98451 29384');
	let navbar: HTMLElement;
	let mobileMenuOpen = $state(false);

	function closeMobileMenu() {
		mobileMenuOpen = false;
	}

	onMount(async () => {
		client.ping();
		try {
			const doc = await databases.getDocument('6a28694e0011040384f9', 'Settings', 'main_settings');
			if (doc.phoneNumber) globalPhone = doc.phoneNumber;
		} catch (e) {
			console.error('Failed to load settings', e);
		}
		if (typeof window !== 'undefined') {
			gsap.registerPlugin(ScrollTrigger);

			const lenisModule = await import('lenis');
			const Lenis = lenisModule.default;

			const lenis = new Lenis({
				duration: 1.2,
				easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
				orientation: 'vertical',
				gestureOrientation: 'vertical',
				smoothWheel: true,
				wheelMultiplier: 1,
				touchMultiplier: 2,
				infinite: false
			});

			lenis.on('scroll', ScrollTrigger.update);

			gsap.ticker.add((time) => {
				lenis.raf(time * 1000);
			});
			gsap.ticker.lagSmoothing(0);

			// Navbar transition
			if (navbar) {
				ScrollTrigger.create({
					start: 'top -50',
					end: 99999,
					toggleClass: { className: 'navbar-scrolled', targets: navbar }
				});
			}
		}
	});

	afterNavigate(() => {
		if (typeof window !== 'undefined') {
			ScrollTrigger.refresh();
		}
	});
</script>

<svelte:head>
	<link rel="icon" type="image/png" href="/site-loader.png" />
</svelte:head>

<Toast />

{#if !$page.url.pathname.startsWith('/admin')}
	<DualBookingPopup />
{/if}

{#if !$page.url.pathname.startsWith('/admin')}
	<PageLoader />
{/if}

{#if !$page.url.pathname.startsWith('/admin')}
	<!-- Mobile Menu Backdrop -->
	<div
		class="mobile-backdrop {mobileMenuOpen ? 'open' : ''}"
		onclick={closeMobileMenu}
		aria-hidden="true"
	></div>

	<nav class="navbar" bind:this={navbar}>
		<div class="logo">
			<img src="/logo.png" alt="Event Bright" class="logo-img logo-default" />
			<img src="/logo-scrolled.png" alt="Event Bright" class="logo-img logo-scrolled-img" />
		</div>

		<div class="nav-links {mobileMenuOpen ? 'open' : ''}">
			<!-- Mobile menu header -->
			<div class="mobile-menu-header">
				<span class="mobile-menu-brand">Menu</span>
				<button class="mobile-close-btn" onclick={closeMobileMenu} aria-label="Close menu">
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<line x1="18" y1="6" x2="6" y2="18"/>
						<line x1="6" y1="6" x2="18" y2="18"/>
					</svg>
				</button>
			</div>

			<div class="nav-links-inner">
				<a href="/#packages" onclick={closeMobileMenu}>
					<span class="nav-link-num">01</span>
					<span class="nav-link-text">Instant Packages</span>
				</a>
				<a href="/venues" onclick={closeMobileMenu}>
					<span class="nav-link-num">02</span>
					<span class="nav-link-text">Venues</span>
				</a>
				<a href="/vendors" onclick={closeMobileMenu}>
					<span class="nav-link-num">03</span>
					<span class="nav-link-text">Vendors</span>
				</a>
				<a href="/#offline-store" onclick={closeMobileMenu}>
					<span class="nav-link-num">04</span>
					<span class="nav-link-text">Offline Store</span>
				</a>
				<a href="/#ai-planner" onclick={closeMobileMenu}>
					<span class="nav-link-num">05</span>
					<span class="nav-link-text">AI Planner</span>
				</a>
				<a href="/#intimate" onclick={closeMobileMenu} class="intimate-link">
					<span class="nav-link-num">06</span>
					<span class="nav-link-text">✨ Intimate Weddings</span>
				</a>
				<a href="/#franchise" onclick={closeMobileMenu}>
					<span class="nav-link-num">07</span>
					<span class="nav-link-text">Franchise</span>
				</a>
				<a href="/about" onclick={closeMobileMenu}>
					<span class="nav-link-num">08</span>
					<span class="nav-link-text">About Us</span>
				</a>
			</div>

			<!-- Mobile CTA buttons -->
			<div class="mobile-menu-cta">
				<a href="/#contact" class="btn-primary" onclick={closeMobileMenu} style="display:inline-block; width:100%; text-align:center;">Inquire Now</a>
				<a href="/#franchise" onclick={closeMobileMenu} class="mobile-investors-btn">Investors &amp; Vendors</a>
				<div class="mobile-socials">
					<a href="https://www.facebook.com/share/1DNUihw31i/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
						<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
					</a>
					<a href="https://www.instagram.com/my_functionbook?igsh=MWRjZTJhMmRrOXhoNg==" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
						<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
					</a>
				</div>
				<p class="mobile-phone">{globalPhone}</p>
			</div>
		</div>

		<div class="nav-actions">
			<button class="lang-btn">{globalPhone}</button>
			<a
				href="/#franchise"
				class="btn-outline"
				style="display:inline-block; margin-right: 15px; border: 1px solid var(--accent-gold); color: var(--accent-gold); padding: 0.5rem 1rem; border-radius: 2px;"
				>Investors &amp; Vendors</a
			>
			<a href="/#contact" class="btn-primary" style="display:inline-block;">Inquire Now</a>
		</div>

		<button
			class="hamburger {mobileMenuOpen ? 'open' : ''}"
			aria-label="Toggle menu"
			onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
		>
			<span></span>
			<span></span>
			<span></span>
		</button>
	</nav>
{/if}

{@render children()}

{#if !$page.url.pathname.startsWith('/admin')}
	<footer class="footer">
		<div class="footer-left">
			<span>Event Bright © 2026</span>
		</div>
		<div class="footer-links">
			<a href="/">About</a>
			<a href="/">Privacy</a>
			<a href="/">Terms</a>
			<a href="/">Site Map</a>
		</div>
		<div class="footer-right" style="display: flex; align-items: center; gap: 1.5rem;">
			<div class="footer-socials" style="display: flex; gap: 1rem; align-items: center;">
				<a href="https://www.facebook.com/share/1DNUihw31i/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Facebook">
					<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
				</a>
				<a href="https://www.instagram.com/my_functionbook?igsh=MWRjZTJhMmRrOXhoNg==" target="_blank" rel="noopener noreferrer" class="social-link" aria-label="Instagram">
					<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
				</a>
			</div>
			<span>{globalPhone}</span>
		</div>
	</footer>
{/if}

{#if !$page.url.pathname.startsWith('/admin')}
	<div class="floating-social-pill">
		<span class="social-title">Follow Us</span>
		<div class="social-icons-wrap">
			<a href="https://www.facebook.com/share/1DNUihw31i/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
				<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
			</a>
			<a href="https://www.instagram.com/my_functionbook?igsh=MWRjZTJhMmRrOXhoNg==" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
				<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
			</a>
		</div>
	</div>
{/if}
