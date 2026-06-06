import re

with open("src/lib/components/AiPlanner.svelte", "r") as f:
    content = f.read()

# 1. Add traditions
trad_string = """  const traditions = [
    { id: 'hindu', label: 'Hindu' },
    { id: 'islamic', label: 'Islamic' },
    { id: 'sikh', label: 'Sikh' },
    { id: 'christian', label: 'Christian' },
    { id: 'jain', label: 'Jain' },
    { id: 'intercultural', label: 'Intercultural / Fusion' }
  ];
"""
content = content.replace("  let suggestedVendors =", trad_string + "\n  let suggestedVendors =")

# 2. Replace HTML
old_html_start = content.find('<div class="hero-content">')
old_html_end = content.find('</section>\n  </div>\n\n  {#if showResults}')

if old_html_start == -1 or old_html_end == -1:
    print("Could not find HTML boundaries")
    exit(1)

new_html = """<div class="hero-header">
        <span class="eyebrow">PRECISION PLANNING</span>
        <h1>AI Powered Budget Matching</h1>
        <p>Configure your vision below. Our neural engine will dynamically assemble your ideal celebration architecture.</p>
      </div>
      
      <div class="configurator-layout" bind:this={formCard}>
        
        <!-- LEFT: BUILDER -->
        <div class="configurator-builder">
          
          <div class="config-section">
            <h3 class="config-title">1. Location & Scale</h3>
            <div class="form-row">
              <div class="input-group">
                <label>City</label>
                <select bind:value={selectedCity}>
                  <option value="">Any City</option>
                  {#each uniqueCities as city}
                    <option value={city}>{city}</option>
                  {/each}
                </select>
              </div>
              <div class="input-group">
                <label>Guest Count</label>
                <input type="number" value="150" />
              </div>
            </div>
          </div>

          <div class="config-section">
            <h3 class="config-title">2. Experience Tier</h3>
            <div class="tier-cards">
              <button 
                class="tier-card {selectedBudgetTier === 'budget' ? 'active' : ''}"
                on:click={() => selectedBudgetTier = 'budget'}
              >
                <div class="tier-icon">💎</div>
                <h4>Budget Friendly</h4>
                <p>Essential luxury, optimized for value.</p>
              </button>
              <button 
                class="tier-card {selectedBudgetTier === 'moderate' ? 'active' : ''}"
                on:click={() => selectedBudgetTier = 'moderate'}
              >
                <div class="tier-icon">👑</div>
                <h4>Moderate Luxe</h4>
                <p>Elevated experiences with premium scale.</p>
              </button>
            </div>
          </div>

          <div class="config-section">
            <h3 class="config-title">3. Cultural Framework</h3>
            <div class="pill-grid">
              {#each traditions as trad}
                <button 
                  class="tradition-pill {selectedTradition === trad.id ? 'active' : ''}"
                  on:click={() => selectedTradition = trad.id}
                >
                  {trad.label}
                </button>
              {/each}
            </div>
          </div>

          <div class="config-section">
            <h3 class="config-title">4. Curate Services</h3>
            {#if !selectedBudgetTier}
              <p class="helper-text">Please select an Experience Tier first.</p>
            {/if}
            <div class="tags-container" class:disabled={!selectedBudgetTier}>
              {#each essentialServices as service}
                <button 
                  class="service-tag {selectedBudgetTier && service.basePackage.includes(selectedBudgetTier) ? 'active-gold' : addedServices.includes(service.name) ? 'active' : ''}" 
                  on:click={() => toggleService(service.name)}
                  disabled={selectedBudgetTier && service.basePackage.includes(selectedBudgetTier)}
                >
                  {service.name}
                  {#if selectedBudgetTier && !service.basePackage.includes(selectedBudgetTier)}
                    <span class="service-price">+${(service.price/1000)}k</span>
                  {/if}
                </button>
              {/each}
            </div>
            {#if serviceStatusMessage}
              <p class="service-status">{serviceStatusMessage}</p>
            {/if}
          </div>
          
        </div>

        <!-- RIGHT: SUMMARY -->
        <div class="configurator-summary">
          <div class="summary-sticky">
            <div class="summary-header">
              <h3>Estimated Investment</h3>
              <div class="computed-price">${totalPrice > 0 ? totalPrice.toLocaleString() : '---'}</div>
            </div>

            <div class="summary-body">
              {#if selectedBudgetTier && selectedTradition && packagesData[selectedTradition] && packagesData[selectedTradition][selectedBudgetTier]}
                {@const pkg = packagesData[selectedTradition][selectedBudgetTier]}
                <div class="summary-block">
                  <h4>Included Events</h4>
                  <div class="mini-event">
                    <strong>{pkg.thaleDivasam.title}</strong>
                    <span>{pkg.thaleDivasam.items.length} Elements • Pax: {pkg.thaleDivasam.food.pax}</span>
                  </div>
                  <div class="mini-event">
                    <strong>{pkg.weddingDay.title}</strong>
                    <span>{pkg.weddingDay.items.length} Elements • Pax: {pkg.weddingDay.food.pax}</span>
                  </div>
                  <button class="btn-outline full-width" style="margin-top:1rem;font-size:0.7rem;padding:0.5rem;" on:click={() => { document.getElementById('full-inclusions-preview')?.scrollIntoView({ behavior: 'smooth' }); }}>View Full Inclusions Below</button>
                </div>
                
                <div class="summary-block">
                  <h4>Preliminary Vendors</h4>
                  <ul class="mini-vendors">
                    {#each suggestedVendors as vendor}
                      <li><strong>{vendor.category}:</strong> {vendor.name}</li>
                    {/each}
                  </ul>
                </div>
              {:else}
                <div class="empty-state">
                  Select your Experience Tier and Cultural Framework to view your customized package details.
                </div>
              {/if}
            </div>

            <div class="summary-footer">
              <button class="btn-primary full-width generate-btn" style="margin-top:0;" on:click={handleGenerate}>
                ✨ GENERATE AI OPTIMIZATION
              </button>
            </div>
          </div>
        </div>

      </div>

      {#if selectedBudgetTier && selectedTradition && packagesData[selectedTradition] && packagesData[selectedTradition][selectedBudgetTier]}
        {@const pkg = packagesData[selectedTradition][selectedBudgetTier]}
        <div id="full-inclusions-preview" class="suggested-vendors-section package-inclusions" style="margin-top: 4rem; width: 100%; max-width: 1200px; background: white; padding: 3rem; border-radius: 8px;">
          <label class="section-label">FULL PACKAGE INCLUSIONS</label>
          <p class="preliminary-note">A tailored breakdown of the services mapped to your selected budget and cultural preference.</p>
          
          <div class="package-details-grid">
            <div class="package-event-card">
              <h4>{pkg.thaleDivasam.title}</h4>
              <ul class="inclusion-list">
                {#each pkg.thaleDivasam.items as item}
                  <li>{item}</li>
                {/each}
              </ul>
              <div class="food-menu-box">
                <h5>Menu (Pax: {pkg.thaleDivasam.food.pax})</h5>
                <p>{pkg.thaleDivasam.food.menu.join(', ')}</p>
              </div>
            </div>
            
            <div class="package-event-card">
              <h4>{pkg.weddingDay.title}</h4>
              <ul class="inclusion-list">
                {#each pkg.weddingDay.items as item}
                  <li>{item}</li>
                {/each}
              </ul>
              <div class="food-menu-box">
                <h5>Menu (Pax: {pkg.weddingDay.food.pax})</h5>
                <p>{pkg.weddingDay.food.menu.join(', ')}</p>
              </div>
            </div>
          </div>
        </div>
      {/if}
"""

content = content[:old_html_start] + new_html + content[old_html_end:]

# 3. Add CSS
css_addition = """
  /* Configurator Redesign */
  .hero-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: auto;
    padding-top: 8rem;
    padding-bottom: 4rem;
  }
  .hero-header {
    text-align: center;
    margin-bottom: 4rem;
  }
  .hero-header h1 {
    font-size: 4rem;
    margin-bottom: 1rem;
    line-height: 1.1;
    color: white;
  }
  .hero-header p {
    color: rgba(255, 255, 255, 0.85);
    font-size: 1.1rem;
    max-width: 600px;
    margin: 0 auto;
  }
  
  .configurator-layout {
    width: 100%;
    max-width: 1200px;
    display: grid;
    grid-template-columns: 1fr;
    gap: 3rem;
    align-items: start;
  }
  @media(min-width: 1024px){
    .configurator-layout { grid-template-columns: 1fr 380px; }
  }

  .configurator-builder {
    background-color: var(--card-bg, #ffffff);
    border: 1px solid var(--card-border, #eaeaea);
    padding: 3rem;
    border-radius: 8px;
    box-shadow: 0 25px 50px rgba(0,0,0,0.1);
    width: 100%;
  }

  .config-section {
    margin-bottom: 3rem;
  }
  .config-section:last-child {
    margin-bottom: 0;
  }
  .config-title {
    font-size: 1.2rem;
    margin-bottom: 1.5rem;
    color: var(--text-primary);
    border-bottom: 1px solid var(--card-border);
    padding-bottom: 0.5rem;
  }

  .tier-cards {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  @media(max-width: 600px){ .tier-cards { grid-template-columns: 1fr; } }
  .tier-card {
    background: transparent;
    border: 2px solid var(--card-border);
    border-radius: 8px;
    padding: 1.5rem;
    text-align: left;
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .tier-card:hover {
    border-color: var(--accent-gold);
  }
  .tier-card.active {
    border-color: var(--accent-gold);
    background: rgba(212, 175, 55, 0.05);
  }
  .tier-icon {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  .tier-card h4 {
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
    color: var(--text-primary);
  }
  .tier-card p {
    font-size: 0.85rem;
    color: var(--text-secondary);
  }

  .pill-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
  @media(min-width: 768px){ .pill-grid { grid-template-columns: repeat(3, 1fr); } }
  .tradition-pill {
    background: transparent;
    border: 1px solid var(--card-border);
    padding: 0.75rem;
    border-radius: 30px;
    font-size: 0.85rem;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.3s ease;
  }
  .tradition-pill:hover {
    border-color: var(--text-primary);
    color: var(--text-primary);
  }
  .tradition-pill.active {
    background: var(--text-primary);
    color: var(--bg-color);
    border-color: var(--text-primary);
  }

  .helper-text {
    font-size: 0.85rem;
    color: var(--text-secondary);
    font-style: italic;
    margin-bottom: 1rem;
  }
  .tags-container.disabled {
    opacity: 0.5;
    pointer-events: none;
  }
  .service-price {
    font-size: 0.7rem;
    opacity: 0.7;
    margin-left: 0.5rem;
  }

  /* Right Summary */
  .configurator-summary {
    position: sticky;
    top: 2rem;
    width: 100%;
  }
  .summary-sticky {
    background-color: var(--card-bg, #ffffff);
    border: 1px solid var(--card-border, #eaeaea);
    border-radius: 8px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    overflow: hidden;
  }
  .summary-header {
    background: rgba(0,0,0,0.02);
    padding: 2rem;
    text-align: center;
    border-bottom: 1px solid var(--card-border);
  }
  .summary-header h3 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 2px;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
  }
  .summary-header .computed-price {
    font-size: 2.5rem;
    border: none;
    padding: 0;
  }
  .summary-body {
    padding: 2rem;
    max-height: 50vh;
    overflow-y: auto;
  }
  .summary-block {
    margin-bottom: 2rem;
  }
  .summary-block h4 {
    font-size: 0.9rem;
    color: var(--accent-gold);
    margin-bottom: 1rem;
    text-transform: uppercase;
    letter-spacing: 1px;
  }
  .mini-event {
    margin-bottom: 1rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--card-border);
  }
  .mini-event:last-child { border: none; margin: 0; padding: 0; }
  .mini-event strong {
    display: block;
    font-size: 0.95rem;
    margin-bottom: 0.2rem;
    color: var(--text-primary);
  }
  .mini-event span {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }
  .mini-vendors {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .mini-vendors li {
    font-size: 0.85rem;
    margin-bottom: 0.5rem;
    color: var(--text-secondary);
  }
  .mini-vendors li strong { color: var(--text-primary); }
  
  .empty-state {
    text-align: center;
    color: var(--text-secondary);
    font-size: 0.9rem;
    line-height: 1.5;
    padding: 2rem 0;
  }
  .summary-footer {
    padding: 1.5rem;
    border-top: 1px solid var(--card-border);
  }
"""

content = content.replace("</style>", css_addition + "\n</style>")

with open("src/lib/components/AiPlanner.svelte", "w") as f:
    f.write(content)

print("Redesign applied successfully.")
