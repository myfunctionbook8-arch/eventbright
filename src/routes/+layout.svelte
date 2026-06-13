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

	let { children } = $props();
	let globalPhone = $state('+91 98451 29384');
	let navbar: HTMLElement;
	let mobileMenuOpen = $state(false);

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
	<PageLoader />
{/if}

{#if !$page.url.pathname.startsWith('/admin')}
	<nav class="navbar" bind:this={navbar}>
		<div class="logo">
			<img src="/logo.png" alt="Event Bright" class="logo-img logo-default" />
			<img src="/logo-scrolled.png" alt="Event Bright" class="logo-img logo-scrolled-img" />
		</div>
		<div class="nav-links {mobileMenuOpen ? 'open' : ''}">
			<a href="/#packages" onclick={() => (mobileMenuOpen = false)}>Instant Packages</a>
			<a href="/venues" onclick={() => (mobileMenuOpen = false)}>Venues</a>
			<a href="/vendors" onclick={() => (mobileMenuOpen = false)}>Vendors</a>
			<a href="/#offline-store" onclick={() => (mobileMenuOpen = false)}>Offline Store</a>
			<a href="/#ai-planner" onclick={() => (mobileMenuOpen = false)}>AI Planner</a>
			<a
				href="/#intimate"
				onclick={() => (mobileMenuOpen = false)}
				style="color: #d4af37; font-weight: bold; letter-spacing: 1px;">✨ Intimate Weddings</a
			>
			<a href="/#franchise" onclick={() => (mobileMenuOpen = false)}>Franchise</a>
			<a href="/about" onclick={() => (mobileMenuOpen = false)}>About Us</a>
		</div>
		<div class="nav-actions">
			<button class="lang-btn">{globalPhone}</button>
			<a
				href="/#franchise"
				class="btn-outline"
				style="display:inline-block; margin-right: 15px; border: 1px solid var(--accent-gold); color: var(--accent-gold); padding: 0.5rem 1rem; border-radius: 2px;"
				>Investors & Vendors</a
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
		<div class="footer-right">
			<span>{globalPhone}</span>
		</div>
	</footer>
{/if}
