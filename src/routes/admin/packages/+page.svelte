<script lang="ts">
  import { onMount } from 'svelte';
  import { databases } from '$lib/appwrite';
  import { toast } from '$lib/stores/toast';
  import { Query } from 'appwrite';

  const DATABASE_ID = '6a28694e0011040384f9';
  const COLLECTION_ID = 'Packages';

  let packages = $state<any[]>([]);
  let pkgVendors = $state<Record<string, {catering: string, photo: string, decor: string}>>({});
  let isSaving = $state(false);

  onMount(async () => {
    try {
      const res = await databases.listDocuments(DATABASE_ID, COLLECTION_ID);
      packages = res.documents.sort((a,b) => {
          const order: Record<string, number> = { 'budget': 1, 'moderate': 2, 'premium': 3 };
          return (order[a.tierId as string] || 99) - (order[b.tierId as string] || 99);
      });
      packages.forEach(pkg => {
          try {
             pkgVendors[pkg.$id] = JSON.parse(pkg.vendors || '{}');
          } catch(e) {
             pkgVendors[pkg.$id] = { catering: '', photo: '', decor: '' };
          }
      });
    } catch (e) {
      console.error(e);
    }
  });

  async function savePackage(pkg: any) {
    isSaving = true;
    try {
      await databases.updateDocument(DATABASE_ID, COLLECTION_ID, pkg.$id, {
        title: pkg.title,
        price: pkg.price.toString(),
        vendors: JSON.stringify(pkgVendors[pkg.$id])
      });
      toast.show('Package saved!', 'success');
    } catch (e) {
      console.error(e);
      toast.show('Failed to save package', 'error');
    }
    isSaving = false;
  }
</script>

<div class="admin-page">
  <h1>Manage Packages (The Art of Celebration)</h1>
  <div class="packages-list">
    {#each packages as pkg}
      <div class="card">
        <h3>{pkg.tierId.toUpperCase()} TIER</h3>
        <div class="form-group">
          <label>Package Title</label>
          <input type="text" bind:value={pkg.title} />
        </div>
        <div class="form-group">
          <label>Price</label>
          <div style="display:flex; align-items:center; gap: 0.5rem;">
            <span style="font-size: 1.2rem; color: var(--text-primary);">₹</span>
            <input type="number" bind:value={pkg.price} placeholder="e.g. 50000" />
          </div>
        </div>
        <div class="form-group">
          <label>Vendors/Services Details</label>
          <div style="display:flex; flex-direction:column; gap: 0.5rem; color: var(--text-primary);">
             <div style="display:flex; align-items:center; gap: 0.5rem;">
                <span style="width: 80px; font-weight: bold; font-size: 0.85rem;">Catering:</span>
                <input type="text" bind:value={pkgVendors[pkg.$id].catering} placeholder="e.g. Standard" />
             </div>
             <div style="display:flex; align-items:center; gap: 0.5rem;">
                <span style="width: 80px; font-weight: bold; font-size: 0.85rem;">Photo:</span>
                <input type="text" bind:value={pkgVendors[pkg.$id].photo} placeholder="e.g. Traditional" />
             </div>
             <div style="display:flex; align-items:center; gap: 0.5rem;">
                <span style="width: 80px; font-weight: bold; font-size: 0.85rem;">Decor:</span>
                <input type="text" bind:value={pkgVendors[pkg.$id].decor} placeholder="e.g. Basic Setup" />
             </div>
          </div>
        </div>
        <button class="btn-primary" onclick={() => savePackage(pkg)} disabled={isSaving}>
          Save {pkg.tierId} Package
        </button>
      </div>
    {/each}
  </div>
</div>

<style>
  .admin-page { max-width: 800px; margin: 0 auto; }
  h1 { 
    margin-bottom: 3rem; 
    font-family: var(--font-serif);
    color: var(--accent-gold);
    font-weight: normal;
    font-size: 2.5rem;
  }
  .packages-list { display: flex; flex-direction: column; gap: 3rem; }
  .card { 
    background: var(--card-bg); 
    padding: 3rem; 
    border-radius: 4px; 
    border: 1px solid var(--card-border);
    box-shadow: 0 10px 30px rgba(0,0,0,0.02); 
  }
  h3 { 
    margin-bottom: 2rem; 
    color: var(--accent-gold); 
    font-family: var(--font-sans);
    letter-spacing: 2px;
    font-size: 1rem;
  }
  .form-group { margin-bottom: 2rem; }
  label { 
    display: block; 
    margin-bottom: 0.5rem; 
    font-size: 0.75rem;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: var(--text-secondary);
  }
  input, textarea { 
    width: 100%; 
    padding: 1rem; 
    border: 1px solid var(--card-border); 
    background: #fff;
    color: var(--text-primary);
    font-family: var(--font-sans);
    border-radius: 4px;
    transition: border-color 0.3s ease;
  }
  input:focus, textarea:focus {
    outline: none;
    border-color: var(--accent-gold);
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
    letter-spacing: 1px;
    margin-top: 1rem;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px var(--accent-glow);
  }
  .btn-primary:hover {
    background: var(--accent-gold-hover);
    transform: translateY(-2px);
  }
</style>
