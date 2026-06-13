<script lang="ts">
	import { onMount } from 'svelte';

	let visible = $state(true);
	let hiding = $state(false);

	onMount(() => {
		// Hide after page is fully loaded (assets, fonts, etc.)
		const hide = () => {
			hiding = true;
			setTimeout(() => {
				visible = false;
			}, 600); // matches fade-out duration
		};

		if (document.readyState === 'complete') {
			// Page already loaded (e.g. fast cache hit) — show briefly then hide
			setTimeout(hide, 800);
		} else {
			window.addEventListener('load', () => setTimeout(hide, 400), { once: true });
		}
	});
</script>

{#if visible}
	<div class="page-loader {hiding ? 'hiding' : ''}">
		<div class="loader-content">
			<img src="/site-loader.png" alt="Loading..." class="loader-logo" />
			<div class="loader-dots">
				<span></span>
				<span></span>
				<span></span>
			</div>
		</div>
	</div>
{/if}

<style>
	.page-loader {
		position: fixed;
		inset: 0;
		z-index: 99999;
		background: #ffffff;
		display: flex;
		justify-content: center;
		align-items: center;
		transition: opacity 0.6s ease, visibility 0.6s ease;
		opacity: 1;
		visibility: visible;
	}

	.page-loader.hiding {
		opacity: 0;
		visibility: hidden;
	}

	.loader-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2rem;
	}

	.loader-logo {
		width: 110px;
		height: 110px;
		object-fit: contain;
		animation: logo-breathe 1.8s ease-in-out infinite;
		filter: drop-shadow(0 8px 24px rgba(0, 0, 0, 0.12));
	}

	@keyframes logo-breathe {
		0%   { transform: scale(0.92) rotate(0deg);   opacity: 0.85; }
		50%  { transform: scale(1.06) rotate(10deg);  opacity: 1;    }
		100% { transform: scale(0.92) rotate(0deg);   opacity: 0.85; }
	}

	.loader-dots {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.loader-dots span {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: #d4af37;
		animation: dot-bounce 1.2s ease-in-out infinite;
	}

	.loader-dots span:nth-child(1) { animation-delay: 0s;    background: #9b5de5; }
	.loader-dots span:nth-child(2) { animation-delay: 0.2s;  background: #00c49a; }
	.loader-dots span:nth-child(3) { animation-delay: 0.4s;  background: #d4af37; }

	@keyframes dot-bounce {
		0%, 80%, 100% { transform: translateY(0);    opacity: 0.5; }
		40%            { transform: translateY(-10px); opacity: 1;   }
	}
</style>
