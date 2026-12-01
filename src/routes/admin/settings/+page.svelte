<script lang="ts">
	import { onMount } from 'svelte';
	import { databases } from '$lib/appwrite';
	import { toast } from '$lib/stores/toast';

	const DATABASE_ID = '6ad7b4640029032fa929';
	const COLLECTION_ID = 'Settings';

	let phoneNumber = $state('');
	let budgetRanges = $state({
		budget: { min: '', max: '' },
		standard: { min: '', max: '' },
		semiPremium: { min: '', max: '' },
		premium: { min: '', max: '' },
		luxury: { min: '', max: '' }
	});
	let isSaving = $state(false);
	let docId = $state('main_settings');

	onMount(async () => {
		try {
			const doc = await databases.getDocument(DATABASE_ID, COLLECTION_ID, docId);
			phoneNumber = doc.phoneNumber;
			let parsed = JSON.parse(doc.budgetRange || '{}');
			if (typeof parsed.budget === 'string' || !parsed.standard) {
				// Migration from old formats
				budgetRanges = {
					budget: { min: '0', max: '30000' },
					standard: { min: '30000', max: '100000' },
					semiPremium: { min: '100000', max: '300000' },
					premium: { min: '300000', max: '1000000' },
					luxury: { min: '1000000', max: '' }
				};
			} else if (parsed.budget) {
				budgetRanges = parsed;
			}
		} catch (e) {
			console.error(e);
		}
	});

	async function save() {
		isSaving = true;
		try {
			await databases.updateDocument(DATABASE_ID, COLLECTION_ID, docId, {
				phoneNumber,
				budgetRange: JSON.stringify(budgetRanges)
			});
			toast.show('Settings saved successfully!', 'success');
		} catch (e) {
			console.error(e);
			toast.show('Failed to save settings', 'error');
		}
		isSaving = false;
	}
</script>

<div class="admin-page">
	<h1>Site Settings</h1>
	<div class="card">
		<div class="form-group">
			<label>Global Phone Number</label>
			<input type="text" bind:value={phoneNumber} placeholder="+91 7592931000" />
			<p class="help">This number appears in the header, footer, and consultation alerts.</p>
		</div>
		<div class="form-group" style="border-top: 1px solid var(--card-border); padding-top: 2rem;">
			<label>AI Planner: Estimated Cost Ranges</label>
			<p class="help" style="margin-bottom: 1.5rem;">
				These values replace the calculated numbers in the AI Planner.
			</p>

			<label>Budget Category</label>
			<div class="range-inputs">
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.budget.min}
						placeholder="Min"
					/>
				</div>
				<span class="sep">-</span>
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.budget.max}
						placeholder="Max"
					/>
				</div>
			</div>

			<label>Standard Category</label>
			<div class="range-inputs">
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.standard.min}
						placeholder="Min"
					/>
				</div>
				<span class="sep">-</span>
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.standard.max}
						placeholder="Max"
					/>
				</div>
			</div>

			<label>Semi-Premium Category</label>
			<div class="range-inputs">
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.semiPremium.min}
						placeholder="Min"
					/>
				</div>
				<span class="sep">-</span>
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.semiPremium.max}
						placeholder="Max"
					/>
				</div>
			</div>

			<label>Premium Category</label>
			<div class="range-inputs">
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.premium.min}
						placeholder="Min"
					/>
				</div>
				<span class="sep">-</span>
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.premium.max}
						placeholder="Max"
					/>
				</div>
			</div>

			<label>Luxury Category</label>
			<div class="range-inputs">
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.luxury.min}
						placeholder="Min"
					/>
				</div>
				<span class="sep">-</span>
				<div class="input-with-icon">
					<span>₹</span><input
						type="number"
						bind:value={budgetRanges.luxury.max}
						placeholder="Max (Leave empty for +)"
					/>
				</div>
			</div>
		</div>

		<div
			class="form-group"
			style="border-top: 1px solid var(--card-border); padding-top: 2rem; margin-top: 2rem;"
		>
			<h2 style="font-size: 1.2rem; margin-bottom: 0.5rem; color: var(--text-primary);">
				Infrastructure & Usage Limits
			</h2>
			<p class="help" style="margin-bottom: 1.5rem;">
				Your platform uses Appwrite Cloud's Free Starter Plan. The free tier <strong
					>does not expire</strong
				>, but it has monthly operational limits. Monitor live usage via your
				<a
					href="https://cloud.appwrite.io"
					target="_blank"
					style="color: var(--accent-gold); text-decoration: none; border-bottom: 1px solid var(--accent-gold);"
					>Appwrite Console</a
				>.
			</p>

			<div class="usage-grid">
				<div class="usage-card">
					<div class="usage-label">Bandwidth</div>
					<div class="usage-value">Limit: 2 GB / month</div>
					<p class="usage-desc">Data transferred between your website and the Appwrite database (e.g. fetching vendor lists or submitting consultation forms).</p>
					<div class="usage-bar"><div class="fill" style="width: 2%"></div></div>
				</div>
				<div class="usage-card">
					<div class="usage-label">Storage</div>
					<div class="usage-value">Limit: 2 GB</div>
					<p class="usage-desc">Total disk space used for storing vendor records, pricing configurations, and consultation lead submissions.</p>
					<div class="usage-bar"><div class="fill" style="width: 5%"></div></div>
				</div>
				<div class="usage-card">
					<div class="usage-label">Monthly Active Users</div>
					<div class="usage-value">Limit: 50,000</div>
					<p class="usage-desc">The total number of unique users generating AI plans or interacting with the database each month.</p>
					<div class="usage-bar"><div class="fill" style="width: 1%"></div></div>
				</div>
				<div class="usage-card">
					<div class="usage-label">Executions</div>
					<div class="usage-value">Limit: 750,000</div>
					<p class="usage-desc">The number of times the database is queried. Each time someone clicks "Generate Plan", an execution is used.</p>
					<div class="usage-bar"><div class="fill" style="width: 1%"></div></div>
				</div>
			</div>
		</div>

		<button class="btn-primary" onclick={save} disabled={isSaving}>
			{isSaving ? 'Saving...' : 'Save Settings'}
		</button>
	</div>
</div>

<style>
	.admin-page {
		max-width: 600px;
		margin: 0 auto;
	}
	h1 {
		margin-bottom: 3rem;
		font-family: var(--font-serif);
		color: var(--accent-gold);
		font-weight: normal;
		font-size: 2.5rem;
	}
	.card {
		background: var(--card-bg);
		padding: 3rem;
		border-radius: 4px;
		border: 1px solid var(--card-border);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.02);
	}
	.form-group {
		margin-bottom: 2rem;
	}
	label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		color: var(--text-secondary);
	}
	input {
		width: 100%;
		padding: 1rem;
		border: 1px solid var(--card-border);
		background: #fff;
		color: var(--text-primary);
		font-family: var(--font-sans);
		border-radius: 4px;
		transition: border-color 0.3s ease;
	}
	input:focus {
		outline: none;
		border-color: var(--accent-gold);
	}
	.help {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-top: 0.5rem;
	}
	.range-inputs {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1.5rem;
	}
	.sep {
		color: var(--text-secondary);
		font-weight: bold;
	}
	.input-with-icon {
		position: relative;
		flex: 1;
	}
	.input-with-icon span {
		position: absolute;
		left: 1rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--text-secondary);
	}
	.input-with-icon input {
		padding-left: 2rem;
	}
	.btn-primary {
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		padding: 1rem 2rem;
		border-radius: 4px;
		cursor: pointer;
		font-weight: bold;
		text-transform: uppercase;
	}
	.btn-primary:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
	}
	.btn-primary:disabled {
		opacity: 0.7;
		cursor: not-allowed;
	}

	/* Usage Grid */
	.usage-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	.usage-card {
		background: rgba(255, 255, 255, 0.03);
		border: 1px solid var(--card-border);
		border-radius: 6px;
		padding: 1rem;
	}
	.usage-label {
		color: var(--text-secondary);
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 1px;
		margin-bottom: 0.25rem;
	}
	.usage-value {
		color: var(--text-primary);
		font-weight: 500;
		margin-bottom: 0.25rem;
		font-size: 1.1rem;
	}
	.usage-desc {
		font-size: 0.75rem;
		color: var(--text-secondary);
		margin-top: 0;
		margin-bottom: 1rem;
		line-height: 1.4;
	}
	.usage-bar {
		width: 100%;
		height: 6px;
		background: rgba(255, 255, 255, 0.1);
		border-radius: 3px;
		overflow: hidden;
	}
	.usage-bar .fill {
		height: 100%;
		background: var(--accent-gold);
		border-radius: 3px;
	}

	@media (max-width: 768px) {
		.usage-grid {
			grid-template-columns: 1fr;
		}
	}
</style>

