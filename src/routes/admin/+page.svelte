<script lang="ts">
	import { onMount } from 'svelte';
	import { tablesDB, MFB_DATABASE_ID, MFB_PROJECT_ID, pingAppwrite } from '$lib/appwriteMfb';
	import { Query } from 'appwrite';

	const APPWRITE_CONSOLE_URL = `https://fra.cloud.appwrite.io/console/project-${MFB_PROJECT_ID}/databases/tablesdb/${MFB_DATABASE_ID}/monitor`;
	const DASHBOARD_TABLES = {
		vendors: '6a2972fe00315904ddee',
		packages: 'Packages',
		consultations: 'Consultations',
		inquiries: 'Contacts'
	};

	let counts = $state({
		vendors: 0,
		packages: 0,
		consultations: 0,
		inquiries: 0
	});

	let isLoading = $state(true);
	let databaseStatus = $state<'checking' | 'connected' | 'paused' | 'error'>('checking');
	let databaseStatusMessage = $state('Checking Appwrite…');
	let lastChecked = $state<Date | null>(null);

	onMount(async () => {
		await checkDatabaseStatus();
		try {
			const entries = await Promise.all(
				Object.entries(DASHBOARD_TABLES).map(async ([key, tableId]) => {
					const result = await tablesDB.listRows({ databaseId: MFB_DATABASE_ID, tableId, queries: [Query.limit(1)] });
					return [key, result.total] as const;
				})
			);
			counts = { ...counts, ...Object.fromEntries(entries) };
		} catch (e) {
			console.error('Error fetching dashboard stats:', e);
		}
		isLoading = false;
	});

	async function checkDatabaseStatus() {
		databaseStatus = 'checking';
		databaseStatusMessage = 'Checking Appwrite…';
		try {
			await pingAppwrite();
			databaseStatus = 'connected';
			databaseStatusMessage = 'Appwrite is responding normally.';
		} catch (error: any) {
			const type = String(error?.type || '');
			const message = String(error?.message || 'Unable to reach Appwrite.');
			if (type === 'project_paused' || message.toLowerCase().includes('project is paused')) {
				databaseStatus = 'paused';
				databaseStatusMessage = 'Project is paused due to inactivity.';
			} else {
				databaseStatus = 'error';
				databaseStatusMessage = message;
			}
		} finally {
			lastChecked = new Date();
		}
	}
</script>

<div class="dashboard">
	<div class="header">
		<h1>Admin Dashboard</h1>
		<p class="subtitle">Platform statistics and activity overview</p>
	</div>

	<section class="database-status" aria-live="polite">
		<div class="status-heading">
			<div>
				<p class="status-eyebrow">Backend connection</p>
				<h2>Appwrite database</h2>
				<p class="status-detail">{databaseStatusMessage}</p>
				{#if lastChecked}<small>Last checked {lastChecked.toLocaleTimeString()}</small>{/if}
			</div>
			<span class="status-badge {databaseStatus}"><span class="status-dot"></span>{databaseStatus === 'checking' ? 'Checking' : databaseStatus === 'connected' ? 'Connected' : databaseStatus === 'paused' ? 'Paused' : 'Unavailable'}</span>
		</div>
		<div class="status-actions">
			<button type="button" onclick={checkDatabaseStatus}>Check again</button>
			<a href={APPWRITE_CONSOLE_URL} target="_blank" rel="noreferrer">Open database console ↗</a>
		</div>
	</section>

	{#if isLoading}
		<div class="loading">Loading dashboard metrics...</div>
	{:else}
		<div class="stats-grid">
			<a href="/admin/vendors" class="stat-card">
				<div class="stat-icon">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" /><path
							d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"
						/><path d="M12 3v6" /></svg
					>
				</div>
				<div class="stat-info">
					<h3>Total Vendors</h3>
					<div class="stat-number">{counts.vendors}</div>
				</div>
				<div class="stat-link-arrow">→</div>
			</a>

			<a href="/admin/packages" class="stat-card">
				<div class="stat-icon">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><path d="m7.5 4.27 9 5.15" /><path
							d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
						/><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></svg
					>
				</div>
				<div class="stat-info">
					<h3>Curated Packages</h3>
					<div class="stat-number">{counts.packages}</div>
				</div>
				<div class="stat-link-arrow">→</div>
			</a>

			<a href="/admin/consultations" class="stat-card">
				<div class="stat-icon">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><path
							d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"
						/><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line
							x1="16"
							y1="17"
							x2="8"
							y2="17"
						/><line x1="10" y1="9" x2="8" y2="9" /></svg
					>
				</div>
				<div class="stat-info">
					<h3>AI Consultations</h3>
					<div class="stat-number">{counts.consultations}</div>
				</div>
				<div class="stat-link-arrow">→</div>
			</a>

			<a href="/admin/inquiries" class="stat-card">
				<div class="stat-icon">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><rect width="20" height="14" x="2" y="7" rx="2" ry="2" /><path
							d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"
						/></svg
					>
				</div>
				<div class="stat-info">
					<h3>Inquiries & Leads</h3>
					<div class="stat-number">{counts.inquiries}</div>
				</div>
				<div class="stat-link-arrow">→</div>
			</a>
		</div>

		<div class="quick-actions">
			<h2>Quick Actions</h2>
			<div class="actions-grid">
				<a href="/admin/settings" class="action-btn">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><path
							d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
						/><circle cx="12" cy="12" r="3" /></svg
					>
					<span>Configure Pricing Limits</span>
				</a>
				<a href="/admin/packages" class="action-btn">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path
							d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
						/></svg
					>
					<span>Edit Packages</span>
				</a>
			</div>
		</div>
	{/if}
</div>

<style>
	.dashboard {
		padding: 1rem;
		max-width: 1200px;
	}
	.header {
		margin-bottom: 3rem;
	}
	.database-status {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 10px;
		padding: 1.25rem 1.5rem;
		margin: -1.5rem 0 2rem;
	}
	.status-heading { align-items: flex-start; display: flex; gap: 1rem; justify-content: space-between; }
	.status-eyebrow { color: var(--accent-gold); font-size: .72rem; font-weight: 700; letter-spacing: .12em; margin: 0 0 .35rem; text-transform: uppercase; }
	.database-status h2 { font-family: var(--font-serif); font-size: 1.45rem; font-weight: 500; margin: 0; }
	.status-detail { color: var(--text-secondary); font-size: .9rem; margin: .35rem 0; }
	.database-status small { color: var(--text-secondary); font-size: .75rem; }
	.status-badge { align-items: center; border-radius: 999px; display: inline-flex; font-size: .75rem; font-weight: 700; gap: .45rem; padding: .45rem .7rem; white-space: nowrap; }
	.status-badge.connected { background: rgba(43, 154, 91, .14); color: #2b9a5b; }
	.status-badge.paused { background: rgba(205, 145, 27, .16); color: #b27800; }
	.status-badge.error { background: rgba(190, 60, 60, .14); color: #b83f3f; }
	.status-badge.checking { background: rgba(120, 120, 120, .14); color: var(--text-secondary); }
	.status-dot { background: currentColor; border-radius: 50%; height: .45rem; width: .45rem; }
	.status-actions { align-items: center; display: flex; gap: 1rem; margin-top: 1rem; }
	.status-actions button, .status-actions a { border: 1px solid var(--card-border); border-radius: 6px; color: var(--text-primary); cursor: pointer; font: inherit; font-size: .82rem; padding: .55rem .8rem; text-decoration: none; }
	.status-actions button { background: rgba(212, 175, 55, .12); }
	.status-actions a { color: var(--accent-gold); }
	.status-actions button:hover, .status-actions a:hover { border-color: var(--accent-gold); }
	@media (max-width: 600px) { .status-heading { flex-direction: column; } .status-actions { align-items: stretch; flex-direction: column; } .status-actions button, .status-actions a { text-align: center; } }
	.header h1 {
		font-size: 2.5rem;
		font-family: var(--font-serif);
		color: var(--accent-gold);
		margin-bottom: 0.5rem;
		font-weight: normal;
	}
	.subtitle {
		color: var(--text-secondary);
		font-size: 1rem;
	}
	.loading {
		padding: 4rem;
		text-align: center;
		color: var(--text-secondary);
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 1.5rem;
		margin-bottom: 4rem;
	}
	.stat-card {
		background: var(--card-bg);
		border: 1px solid var(--card-border);
		border-radius: 8px;
		padding: 2rem;
		display: flex;
		align-items: center;
		gap: 1.5rem;
		text-decoration: none;
		transition: all 0.3s ease;
		position: relative;
		overflow: hidden;
	}
	.stat-card:hover {
		transform: translateY(-5px);
		border-color: var(--accent-gold);
		box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
	}
	.stat-icon {
		color: var(--accent-gold);
		background: rgba(212, 175, 55, 0.1);
		width: 60px;
		height: 60px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 12px;
	}
	.stat-info {
		flex: 1;
	}
	.stat-info h3 {
		font-size: 0.85rem;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 1px;
		margin-bottom: 0.5rem;
		font-weight: normal;
	}
	.stat-number {
		font-size: 2rem;
		color: var(--text-primary);
		font-family: var(--font-serif);
		font-weight: bold;
	}
	.stat-link-arrow {
		position: absolute;
		right: 1.5rem;
		top: 50%;
		transform: translateY(-50%) translateX(20px);
		opacity: 0;
		color: var(--accent-gold);
		font-size: 1.5rem;
		transition: all 0.3s ease;
	}
	.stat-card:hover .stat-link-arrow {
		transform: translateY(-50%) translateX(0);
		opacity: 1;
	}

	.quick-actions h2 {
		font-size: 1.5rem;
		color: var(--text-primary);
		margin-bottom: 1.5rem;
		font-family: var(--font-serif);
	}
	.actions-grid {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.action-btn {
		background: transparent;
		border: 1px solid var(--accent-gold);
		color: var(--accent-gold);
		padding: 1rem 2rem;
		border-radius: 4px;
		text-decoration: none;
		font-size: 0.9rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		transition: all 0.3s ease;
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
	}
	.action-btn:hover {
		background: var(--accent-gold);
		color: #000;
	}
</style>

