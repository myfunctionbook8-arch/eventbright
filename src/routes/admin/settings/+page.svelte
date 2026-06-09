<script lang="ts">
  import { onMount } from 'svelte';
  import { databases } from '$lib/appwrite';
  import { toast } from '$lib/stores/toast';

  const DATABASE_ID = '6a28694e0011040384f9';
  const COLLECTION_ID = 'Settings';

  let phoneNumber = $state('');
  let budgetRanges = $state({ budget: {min:'',max:''}, moderate: {min:'',max:''}, premium: {min:'',max:''} });
  let isSaving = $state(false);
  let docId = $state('main_settings');

  onMount(async () => {
    try {
      const doc = await databases.getDocument(DATABASE_ID, COLLECTION_ID, docId);
      phoneNumber = doc.phoneNumber;
      let parsed = JSON.parse(doc.budgetRange || '{}');
      if (typeof parsed.budget === 'string') {
        // Migration from old string format
        budgetRanges = { budget: {min:'',max:''}, moderate: {min:'',max:''}, premium: {min:'',max:''} };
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
      <input type="text" bind:value={phoneNumber} placeholder="+91 98451 29384" />
      <p class="help">This number appears in the header, footer, and consultation alerts.</p>
    </div>
    <div class="form-group" style="border-top: 1px solid var(--card-border); padding-top: 2rem;">
      <label>AI Planner: Estimated Cost Ranges</label>
      <p class="help" style="margin-bottom: 1.5rem;">These values replace the calculated numbers in the AI Planner.</p>
      
      <label>Budget Range</label>
      <div class="range-inputs">
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.budget.min} placeholder="Min" /></div>
        <span class="sep">-</span>
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.budget.max} placeholder="Max" /></div>
      </div>

      <label>Moderate Range</label>
      <div class="range-inputs">
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.moderate.min} placeholder="Min" /></div>
        <span class="sep">-</span>
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.moderate.max} placeholder="Max" /></div>
      </div>

      <label>Premium / Luxury Range</label>
      <div class="range-inputs">
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.premium.min} placeholder="Min" /></div>
        <span class="sep">-</span>
        <div class="input-with-icon"><span>₹</span><input type="number" bind:value={budgetRanges.premium.max} placeholder="Max (Leave empty for +)" /></div>
      </div>
    </div>
    <button class="btn-primary" onclick={save} disabled={isSaving}>
      {isSaving ? 'Saving...' : 'Save Settings'}
    </button>
  </div>
</div>

<style>
  .admin-page { max-width: 600px; margin: 0 auto; }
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
    box-shadow: 0 10px 30px rgba(0,0,0,0.02); 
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
  .help { font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.5rem; }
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
    letter-spacing: 1px;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px var(--accent-glow);
  }
  .btn-primary:hover {
    background: var(--accent-gold-hover);
    transform: translateY(-2px);
  }
</style>
