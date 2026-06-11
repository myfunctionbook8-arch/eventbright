<script lang="ts">
  import { onMount } from 'svelte';
  import { databases } from '$lib/appwrite';
  import { Query } from 'appwrite';

  const DATABASE_ID = '6a28694e0011040384f9';
  const COLLECTION_ID = 'Contacts';

  let inquiries = $state<any[]>([]);
  let isLoading = $state(true);

  onMount(async () => {
    try {
      const contactsRes = databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
        Query.orderDesc('$createdAt'),
        Query.limit(50)
      ]);
      const packageRes = databases.listDocuments(DATABASE_ID, 'PackageInquiries', [
        Query.orderDesc('$createdAt'),
        Query.limit(50)
      ]).catch(() => ({ documents: [] })); // fallback if collection not ready

      const [contactsData, packageData] = await Promise.all([contactsRes, packageRes]);

      let allInqs = [
        ...contactsData.documents.map(d => ({...d, inqType: 'General'})),
        ...packageData.documents.map(d => ({
          ...d, 
          inqType: 'Instant Package Inquiries',
          message: `Package Tier: ${d.tierId?.toUpperCase() || 'N/A'}\nVendor: ${d.vendorName || 'N/A'}\n\nUser Message: ${d.message || 'No additional message.'}`
        }))
      ];

      allInqs.sort((a,b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime());
      inquiries = allInqs;
    } catch (e) {
      console.error(e);
    }
    isLoading = false;
  });
</script>

<div class="admin-page">
  <div class="header">
    <h1>Inquiries & Investors</h1>
    <p class="subtitle">Manage leads from the Franchise platform and standard contact form.</p>
  </div>

  <div class="card">
    {#if isLoading}
      <div class="loading">Loading inquiries...</div>
    {:else if inquiries.length === 0}
      <div class="empty-state">No inquiries found yet.</div>
    {:else}
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Name</th>
              <th>Contact</th>
              <th>Message / Inquiry Type</th>
            </tr>
          </thead>
          <tbody>
            {#each inquiries as inquiry}
              <tr>
                <td class="date-col">{new Date(inquiry.$createdAt).toLocaleDateString()}</td>
                <td class="name-col">{inquiry.name}</td>
                <td>
                  <div class="contact-info">
                    <a href="mailto:{inquiry.email}">{inquiry.email}</a>
                    {#if inquiry.phone}
                      <span>{inquiry.phone}</span>
                    {/if}
                  </div>
                </td>
                <td class="message-col">
                  {#if inquiry.inqType === 'Instant Package Inquiries'}
                    <span class="badge package">Instant Package Inquiries</span>
                  {:else if inquiry.message && inquiry.message.includes('Franchise/Investor')}
                    <span class="badge investor">Investor</span>
                  {/if}
                  <div class="msg-text">{inquiry.message}</div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</div>

<style>
  .admin-page { padding: 2rem; }
  .header { margin-bottom: 2rem; }
  .header h1 { font-family: var(--font-serif); color: var(--accent-gold); font-size: 2.5rem; margin-bottom: 0.5rem; }
  .subtitle { color: var(--text-secondary); }
  .card { background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 8px; padding: 2rem; }
  
  .loading, .empty-state { text-align: center; color: var(--text-secondary); padding: 3rem 0; }
  
  .table-container { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; text-align: left; }
  th { padding: 1rem; border-bottom: 1px solid var(--accent-gold); color: var(--text-secondary); font-weight: normal; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px; }
  td { padding: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); vertical-align: top; }
  
  .date-col { color: var(--text-secondary); font-size: 0.9rem; white-space: nowrap; }
  .name-col { font-weight: bold; color: var(--text-primary); }
  .contact-info { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9rem; }
  .contact-info a { color: var(--accent-gold); text-decoration: none; }
  .contact-info a:hover { text-decoration: underline; }
  .contact-info span { color: var(--text-secondary); }
  
  .message-col { max-width: 400px; }
  .msg-text { font-size: 0.9rem; color: var(--text-secondary); line-height: 1.5; margin-top: 0.5rem; }
  
  .badge { display: inline-block; padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.7rem; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
  .badge.investor { background: rgba(212, 175, 55, 0.2); color: var(--accent-gold); border: 1px solid var(--accent-gold); }
  .badge.package { background: rgba(46, 125, 50, 0.2); color: #4caf50; border: 1px solid #4caf50; }
</style>
