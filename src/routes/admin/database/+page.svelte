<script lang="ts">
	import { onMount } from 'svelte';
	import { Query } from 'appwrite';
	import { MFB_DATABASE_ID, tablesDB } from '$lib/appwriteMfb';
	import { toast } from '$lib/stores/toast';

	const tables = [
		{ id: 'Settings', name: 'Settings' },
		{ id: 'Contacts', name: 'Contacts' },
		{ id: 'Consultations', name: 'Consultations' },
		{ id: 'Packages', name: 'Packages' },
		{ id: '6a296cda0032e69d4cd8', name: 'Vendors · archive 1' },
		{ id: '6a2970f1001886a2a33e', name: 'Vendors · archive 2' },
		{ id: '6a29727b000ebcf52813', name: 'Vendors · archive 3' },
		{ id: '6a2972fe00315904ddee', name: 'Vendors · current' },
		{ id: 'PackageInquiries', name: 'Package inquiries' },
		{ id: 'Venues', name: 'Venues' },
		{ id: 'VenueInquiries', name: 'Venue inquiries' },
		{ id: 'EssentialServices', name: 'Essential services' },
		{ id: '6a286a170006c726ee39', name: 'Vendors · archive 4' },
		{ id: 'ClientVoices', name: 'Client voices' }
	];

	let tableCounts = $state<Record<string, number>>({});
	let selectedTable = $state(tables[0]);
	let rows = $state<any[]>([]);
	let isLoadingTables = $state(true);
	let isLoadingRows = $state(false);

	onMount(async () => {
		await loadTableCounts();
		await loadRows(selectedTable);
	});

	async function loadTableCounts() {
		isLoadingTables = true;
		try {
			const entries = await Promise.all(
				tables.map(async (table) => {
					const result = await tablesDB.listRows({
						databaseId: MFB_DATABASE_ID,
						tableId: table.id,
						queries: [Query.limit(1)]
					});
					return [table.id, result.total] as const;
				})
			);
			tableCounts = Object.fromEntries(entries);
		} catch (error) {
			console.error(error);
			toast.show('Unable to load database overview.', 'error');
		} finally {
			isLoadingTables = false;
		}
	}

	async function loadRows(table = selectedTable) {
		selectedTable = table;
		isLoadingRows = true;
		try {
			const firstPage = await tablesDB.listRows({
				databaseId: MFB_DATABASE_ID,
				tableId: table.id,
				queries: [Query.limit(100), Query.offset(0)]
			});
			const allRows = [...firstPage.rows];
			for (let offset = 100; offset < firstPage.total; offset += 100) {
				const nextPage = await tablesDB.listRows({
					databaseId: MFB_DATABASE_ID,
					tableId: table.id,
					queries: [Query.limit(100), Query.offset(offset)]
				});
				allRows.push(...nextPage.rows);
			}
			rows = allRows.map((row: any) => ({ $id: row.$id, $createdAt: row.$createdAt, ...row.data }));
		} catch (error) {
			console.error(error);
			rows = [];
			toast.show(`Unable to load ${table.name}.`, 'error');
		} finally {
			isLoadingRows = false;
		}
	}
</script>

<div class="page">
	<header>
		<p class="eyebrow">Appwrite · tablesdb</p>
		<h1>Database overview</h1>
		<p>Browse all backend tables and the records they currently contain.</p>
	</header>

	{#if isLoadingTables}
		<p class="status">Loading database details…</p>
	{:else}
		<div class="layout">
			<aside class="table-list">
				{#each tables as table}
					<button class:active={selectedTable.id === table.id} onclick={() => loadRows(table)}>
						<span>{table.name}</span><strong>{tableCounts[table.id] ?? 0}</strong>
					</button>
				{/each}
			</aside>
			<section class="rows-panel">
				<div class="rows-header"><div><h2>{selectedTable.name}</h2><p>{rows.length} record{rows.length === 1 ? '' : 's'}</p></div>{#if selectedTable.id === 'ClientVoices'}<a href="/admin/client-voices">Edit client voices →</a>{/if}</div>
				{#if isLoadingRows}
					<p class="status">Loading records…</p>
				{:else if rows.length === 0}
					<p class="status">This table has no records.</p>
				{:else}
					<div class="rows-table-wrap"><table class="rows-table"><thead><tr><th>Row ID</th><th>Created</th>{#each [...new Set(rows.flatMap((row) => Object.keys(row).filter((key) => !key.startsWith('$'))))] as key}<th>{key}</th>{/each}</tr></thead><tbody>{#each rows as row}<tr><td><code>{row.$id}</code></td><td>{new Date(row.$createdAt).toLocaleString()}</td>{#each [...new Set(rows.flatMap((item) => Object.keys(item).filter((key) => !key.startsWith('$'))))] as key}<td>{typeof row[key] === 'object' ? JSON.stringify(row[key]) : String(row[key] ?? '')}</td>{/each}</tr>{/each}</tbody></table></div>
				{/if}
			</section>
		</div>
	{/if}
</div>

<style>
	.page { max-width: 1400px; }
	header { margin-bottom: 2rem; }
	.eyebrow { color: var(--accent-gold); font-size: .75rem; font-weight: 700; letter-spacing: .12em; margin: 0 0 .4rem; text-transform: uppercase; }
	h1 { font-family: var(--font-serif); font-size: 2.4rem; margin: 0; }
	header p:not(.eyebrow), .rows-header p { color: var(--text-secondary); margin: .5rem 0 0; }
	.status { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; color: var(--text-secondary); padding: 2rem; }
	.rows-table-wrap { overflow-x: auto; background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; }
	.rows-table { border-collapse: collapse; min-width: 100%; white-space: nowrap; }
	.rows-table th, .rows-table td { border-bottom: 1px solid var(--card-border); padding: .85rem 1rem; text-align: left; vertical-align: top; }
	.rows-table th { background: rgba(212,175,55,.08); color: var(--accent-gold); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase; }
	.rows-table td { color: var(--text-secondary); max-width: 360px; overflow: hidden; text-overflow: ellipsis; }
	.layout { display: grid; gap: 1.5rem; grid-template-columns: 260px minmax(0, 1fr); }
	.table-list { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; display: flex; flex-direction: column; height: fit-content; overflow: hidden; }
	.table-list button { align-items: center; background: transparent; border: 0; border-bottom: 1px solid var(--card-border); color: var(--text-primary); cursor: pointer; display: flex; font: inherit; justify-content: space-between; padding: .8rem 1rem; text-align: left; }
	.table-list button:last-child { border-bottom: 0; }
	.table-list button.active { background: rgba(212,175,55,.12); color: var(--accent-gold); }
	.table-list strong { color: var(--accent-gold); font-size: .85rem; }
	.rows-panel { min-width: 0; }
	.rows-header { align-items: center; display: flex; justify-content: space-between; margin-bottom: 1rem; }
	.rows-header h2 { font-family: var(--font-serif); margin: 0; }
	.rows-header a { color: var(--accent-gold); font-weight: 700; text-decoration: none; }
	.rows { display: grid; gap: .75rem; }
	article { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 6px; overflow: hidden; }
	.row-meta { align-items: center; border-bottom: 1px solid var(--card-border); display: flex; justify-content: space-between; padding: .65rem .9rem; }
	code { color: var(--accent-gold); }
	time { color: var(--text-secondary); font-size: .75rem; }
	pre { color: var(--text-primary); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: .78rem; margin: 0; max-height: 360px; overflow: auto; padding: 1rem; white-space: pre-wrap; word-break: break-word; }
	@media (max-width: 800px) { .layout { grid-template-columns: 1fr; } .table-list { max-height: 260px; overflow: auto; } .rows-header { align-items: flex-start; flex-direction: column; gap: .75rem; } }
</style>

