<script lang="ts">
	import { fade, fly } from 'svelte/transition';
</script>

<svelte:head>
	<title>About Us - MyFunctionBook</title>
	<meta
		name="description"
		content="Intelligent event planning and vendor discovery platform powered by AI."
	/>
</svelte:head>

<div class="about-container" in:fade={{ duration: 600 }}>
	<!-- Hero Section -->
	<section class="about-hero">
		<div class="hero-content" in:fly={{ y: 30, duration: 800, delay: 200 }}>
			<span class="eyebrow">ABOUT US</span>
			<h1>MyFunctionBook</h1>
			<p class="subtitle">From Budget to Luxury, Powered by AI. 🚀</p>
			<div class="accent-line"></div>
		</div>
	</section>

	<!-- Content Section -->
	<section class="about-content" in:fly={{ y: 40, duration: 800, delay: 400 }}>
		<div class="content-card">
			<p>
				<strong>MyFunctionBook</strong> is an intelligent event planning and vendor discovery platform
				designed to help customers plan memorable celebrations with ease. Whether it's a wedding, engagement,
				birthday, corporate event, housewarming, or any special occasion, we connect customers with trusted
				vendors and services all in one place.
			</p>

			<p>
				We understand that every event is unique and every customer has a different budget. That's
				why our vendors are categorized into <strong>Budget, Moderate, Premium, and Luxury</strong> segments,
				ensuring that everyone can find services that match their expectations and spending plans.
			</p>

			<div class="highlight-box">
				<h3>AI-Powered Recommendations</h3>
				<p>
					What makes MyFunctionBook truly unique is our AI-powered vendor recommendation system.
					Customers can simply enter their event details, such as location, guest count, budget, and
					requirements, and our AI will intelligently suggest the most suitable vendors and service
					packages within their budget range. This saves time, eliminates guesswork, and helps
					customers make confident decisions faster.
				</p>
			</div>

			<p>
				From catering, decoration, photography, makeup, entertainment, rentals, gifts, and bridal
				services to complete event coordination, MyFunctionBook brings everything together in one
				platform.
			</p>

			<div class="mission-statement">
				<span class="quote-icon">"</span>
				<p>
					<strong>Our mission is simple:</strong> to make event planning easier, smarter, and accessible
					to everyone—whether you're organizing a budget-friendly function or a luxury celebration.
				</p>
			</div>
		</div>
	</section>
</div>

<style>
	.about-container {
		padding: 8rem 2rem 4rem;
		max-width: 1000px;
		margin: 0 auto;
		font-family: var(--font-sans);
		color: var(--text-primary);
		min-height: 100vh;
	}

	.about-hero {
		text-align: center;
		padding: 6rem 2rem 4rem;
		margin: -8rem -2rem 4rem; /* match container padding offset */
		background:
			linear-gradient(to bottom, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 100%),
			url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80')
				center/cover;
		color: #fff;
		border-radius: 0 0 20px 20px;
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
	.about-hero h1 {
		font-size: clamp(2.5rem, 6vw, 4.5rem);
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

	.about-content {
		display: flex;
		justify-content: center;
	}
	.content-card {
		background: #ffffff;
		padding: 4rem;
		border-radius: 20px;
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.04);
		border: 1px solid var(--card-border);
		font-size: 1.1rem;
		line-height: 1.8;
		color: #4a4a4a;
	}
	.content-card p {
		margin-bottom: 1.5rem;
	}
	.content-card strong {
		color: #000;
	}

	.highlight-box {
		background: rgba(212, 175, 55, 0.05);
		border-left: 4px solid var(--accent-gold);
		padding: 2rem;
		margin: 2.5rem 0;
		border-radius: 0 12px 12px 0;
	}
	.highlight-box h3 {
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin: 0 0 1rem 0;
		font-size: 1.5rem;
	}
	.highlight-box p {
		margin: 0;
		font-size: 1.05rem;
	}

	.mission-statement {
		margin-top: 3rem;
		text-align: center;
		position: relative;
		padding: 2rem;
		background: linear-gradient(135deg, rgba(0, 0, 0, 0.02) 0%, rgba(0, 0, 0, 0.05) 100%);
		border-radius: 12px;
	}
	.quote-icon {
		position: absolute;
		top: -20px;
		left: 50%;
		transform: translateX(-50%);
		font-family: var(--font-serif);
		font-size: 4rem;
		color: var(--accent-gold);
		line-height: 1;
		background: #fff;
		padding: 0 10px;
		border-radius: 50%;
	}
	.mission-statement p {
		margin: 0;
		font-size: 1.2rem;
		font-style: italic;
		color: #2c2c2c;
	}

	@media (max-width: 768px) {
		.about-container {
			padding: 6rem 1rem 3rem;
		}
		.content-card {
			padding: 2rem;
		}
		.highlight-box {
			padding: 1.5rem;
		}
	}
</style>
