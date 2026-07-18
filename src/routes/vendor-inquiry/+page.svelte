<script lang="ts">
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	// Step control
	let currentStep = $state(1);
	let isSubmitting = $state(false);
	let isSubmitted = $state(false);

	// Questionnaire States
	let q1_companyName = $state('');
	let q2_contactPerson = $state('');
	let q3_primaryPhone = $state('');
	let q4_secondaryPhone = $state('');
	let q5_contactEmail = $state('');
	let q6_state = $state(''); // Kerala, Tamil Nadu, Karnataka
	let q7_areas = $state<string[]>([]); // list of selected areas
	let q7_otherArea = $state('');
	let q8_website = $state('');
	let q9_instagram = $state('');
	let q10_description = $state('');
	let q11_classification = $state(''); // Budget, Moderate, Premium, Luxury
	let q12_services = $state<string[]>([]); // services offered
	let q12_otherService = $state('');
	let q13_fssai = $state(''); // FSSAI Registration Number (required if Catering selected)
	let q14_yearsInBusiness = $state('');
	let q15_specialties = $state('');
	let q16_pricingStructure = $state<string[]>([]); // pricing structure
	let q16_otherPricing = $state('');
	let q17_minBookingValue = $state('');
	let q18_priceRange = $state('');
	let q19_commissionRate = $state('');
	let q20_eventTypes = $state<string[]>([]); // weddings, corporate, parties, destination, etc
	let q20_otherEvent = $state('');
	let q21_successStories = $state('');
	let q22_portfolioLinks = $state('');
	let q23_sustainability = $state('');
	let q24_additionalInfo = $state('');

	// Question options lists
	const states = ['Kerala', 'Tamil Nadu', 'Karnataka'];

	const areasList = [
		'Guruvayur',
		'Thrissur',
		'Cochin',
		'Ernakulam',
		'Trivandrum',
		'Malappuram',
		'Kasaragod',
		'Kannur',
		'Kollam',
		'Kottayam',
		'Alappuzha',
		'Kozhikode',
		'Pathanamthitta',
		'Idukki',
		'Wayanad',
		'Palakkad',
		'Chennai',
		'Coimbatore',
		'Bangalore',
		'Mangalore',
		'Other'
	];

	const servicesList = [
		'Bartenders',
		'Boutiques',
		'Catering',
		'Destination Weddings',
		'Entertainment (DJ, Music Band, Dancers)',
		'Event Coordinators',
		'Event Management',
		'Event Planning',
		'Fireworks, Special Effects & Smoke Effects',
		'Florists & Decoration',
		'Generators / Power Solutions',
		'Hair & Makeup',
		'Hosting Services',
		'Hotels',
		'Invitation Designers & Printers',
		'Jewellery',
		'LED Walls',
		'Lighting',
		'Luxury Cars',
		'Photography & Videography',
		'Platforms & Carpets',
		'Property Rentals',
		'Return Gifts',
		'Security Services',
		'Sound Systems',
		'Tents & Structures (German Hangers, Pagodas, Time Sheet, etc.)',
		'Tour Packages & Stays',
		'Transport Services',
		'Utilities',
		'Venues',
		'Wedding Cakes & Pastries',
		'Other'
	];

	const pricingList = [
		'Package-Based Pricing',
		'Hourly Pricing',
		'Flat Rate Pricing',
		'Value-Based Pricing',
		'Cost-Plus Pricing',
		'Other'
	];

	const classifications = ['Budget', 'Moderate', 'Premium', 'Luxury'];

	const eventTypesList = [
		'Weddings',
		'Corporate Events',
		'Parties',
		'Destination Weddings',
		'Other Events'
	];

	// Validation helpers
	function showErr(msg: string): boolean {
		toast.show(msg, 'error');
		return false;
	}

	function validateStep(step: number): boolean {
		if (step === 1) {
			if (!q1_companyName.trim()) return showErr('Company Name is required.');
			if (!q2_contactPerson.trim()) return showErr('Contact Person is required.');
			if (!q3_primaryPhone.trim()) return showErr('Primary Contact Number is required.');
			if (!q4_secondaryPhone.trim()) return showErr('Secondary Contact Number is required.');
			if (!q5_contactEmail.trim()) return showErr('Contact Email is required.');
			if (!q6_state) return showErr('State / Province is required.');
			if (q7_areas.length === 0) return showErr('At least one Area Covered must be selected.');
			if (q7_areas.includes('Other') && !q7_otherArea.trim()) return showErr('Please specify the other area.');
			if (!q8_website.trim()) return showErr('Website / URL is required. Enter "None" if not applicable.');
			if (!q9_instagram.trim()) return showErr('Instagram Page Link is required.');
		}
		if (step === 2) {
			if (!q10_description.trim()) return showErr('Company Description is required.');
			if (!q11_classification) return showErr('Business Classification is required.');
			if (q12_services.length === 0) return showErr('At least one Service Offered must be selected.');
			if (q12_services.includes('Other') && !q12_otherService.trim()) return showErr('Please specify the other service.');
		}
		if (step === 3) {
			if (q12_services.includes('Catering') && !q13_fssai.trim()) return showErr('FSSAI Registration Number is required for Catering service providers.');
			if (q14_yearsInBusiness === undefined || q14_yearsInBusiness === null || String(q14_yearsInBusiness).trim() === '') return showErr('Years in Business is required.');
			if (!q15_specialties.trim()) return showErr('Key specialties and differentiators are required.');
		}
		if (step === 4) {
			if (q16_pricingStructure.length === 0) return showErr('At least one Pricing Structure must be selected.');
			if (q16_pricingStructure.includes('Other') && !q16_otherPricing.trim()) return showErr('Please specify the other pricing structure.');
			if (!q17_minBookingValue.trim()) return showErr('Minimum order/booking value is required.');
			if (!q18_priceRange.trim()) return showErr('Price range is required.');
			if (!q19_commissionRate.trim()) return showErr('Commission rate offer is required.');
		}
		if (step === 5) {
			if (q20_eventTypes.length === 0) return showErr('At least one Event Type must be selected.');
			if (q20_eventTypes.includes('Other Events') && !q20_otherEvent.trim()) return showErr('Please specify the other event types.');
			if (!q21_successStories.trim()) return showErr('Notable success stories or memorable events are required.');
			if (!q22_portfolioLinks.trim()) return showErr('Portfolio links are required.');
			if (!q23_sustainability.trim()) return showErr('Sustainability explanation is required.');
			if (!q24_additionalInfo.trim()) return showErr('Additional comments are required.');
		}
		return true;
	}

	function nextStep() {
		if (validateStep(currentStep)) {
			currentStep += 1;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	function prevStep() {
		if (currentStep > 1) {
			currentStep -= 1;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	function formatMessageBody() {
		return `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 VENDOR PARTNERSHIP INQUIRY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 1. COMPANY INFORMATION
• Company Name: ${q1_companyName}
• Contact Person: ${q2_contactPerson}
• Primary Contact Number: ${q3_primaryPhone}
• Secondary Contact Number: ${q4_secondaryPhone}
• Contact Email: ${q5_contactEmail}
• State / Province: ${q6_state}
• Areas Covered: ${q7_areas.concat(q7_areas.includes('Other') && q7_otherArea ? [q7_otherArea] : []).join(', ')}
• Website: ${q8_website}
• Instagram Page Link: ${q9_instagram}

👤 2. BUSINESS PROFILE
• Company Description:
  ${q10_description}
• Business Classification: ${q11_classification}

🛠️ 3. SERVICES OFFERED
• Services Offered: ${q12_services.concat(q12_services.includes('Other') && q12_otherService ? [q12_otherService] : []).join(', ')}

📜 4. EXPERIENCE & OPERATIONS
• FSSAI Registration Number (Catering): ${q12_services.includes('Catering') ? q13_fssai : 'N/A'}
• Years in Business: ${q14_yearsInBusiness}
• Specialties & Key Features:
  ${q15_specialties}

💰 5. PRICING INFORMATION
• Pricing Structure: ${q16_pricingStructure.concat(q16_pricingStructure.includes('Other') && q16_otherPricing ? [q16_otherPricing] : []).join(', ')}
• Minimum Booking Value: ${q17_minBookingValue}
• Price Range: ${q18_priceRange}
• MFB Commission Offered: ${q19_commissionRate}

📅 6. EVENT EXPERIENCE & PORTFOLIO
• Experience Event Types: ${q20_eventTypes.concat(q20_eventTypes.includes('Other Events') && q20_otherEvent ? [q20_otherEvent] : []).join(', ')}
• Success Stories / Memorable Events:
  ${q21_successStories}
• Sample Work / Portfolio Links:
  ${q22_portfolioLinks}

🌱 7. SUSTAINABILITY & EXTRA
• Eco-friendly / Sustainable Practices:
  ${q23_sustainability}
• Additional Comments / Info:
  ${q24_additionalInfo}`;
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!validateStep(5)) return;

		isSubmitting = true;
		try {
			const formattedMessage = formatMessageBody();
			await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
				name: `${q1_companyName} (${q2_contactPerson})`,
				email: q5_contactEmail,
				phone: q3_primaryPhone,
				message: formattedMessage
			});
			isSubmitted = true;
		} catch (err) {
			console.error(err);
			toast.show('Submission failed. Please try again.', 'error');
		}
		isSubmitting = false;
	}
</script>

<svelte:head>
	<title>Vendor Partnership Inquiry — Event Bright</title>
	<meta
		name="description"
		content="Join the Event Bright premium vendor partner network. Fill out the comprehensive partnership inquiry form."
	/>
</svelte:head>

<div class="page-wrapper">
	<!-- Hero -->
	<div class="hero-bg">
		<div class="hero-overlay"></div>
		<div class="hero-content">
			<span class="eyebrow">JOIN OUR NETWORK</span>
			<h1>Vendor Partnership<br /><span class="gold">Inquiry</span></h1>
			<p>
				Become part of the Event Bright curated vendor ecosystem. We connect top-tier service
				providers with premium wedding clients across India.
			</p>
		</div>
	</div>

	<!-- Form Section -->
	<section class="form-section">
		{#if isSubmitted}
			<div class="success-card">
				<div class="success-icon">✓</div>
				<h2>Application Submitted!</h2>
				<p>
					Thank you for applying to join the Event Bright Partner Network. Our vendor relations team
					will review your comprehensive business profile and get back to you within <strong>2–3 business days</strong>.
				</p>
				<a href="/" class="btn-primary">Back to Home</a>
			</div>
		{:else}
			<div class="form-container">
				<div class="form-header">
					<h2>Vendor Partnership Application</h2>
					<p>Step {currentStep} of 5 — All questions are mandatory</p>
				</div>

				<!-- Step Progress Bar -->
				<div class="steps-progress">
					<div class="progress-bar-fill" style="width: {((currentStep - 1) / 4) * 100}%"></div>
					<div class="steps-nodes">
						{#each [1, 2, 3, 4, 5] as step}
							<div class="step-node {currentStep === step ? 'active' : ''} {currentStep > step ? 'completed' : ''}">
								{step}
							</div>
						{/each}
					</div>
				</div>

				<form onsubmit={handleSubmit} class="inquiry-form">
					<!-- STEP 1: COMPANY INFORMATION -->
					{#if currentStep === 1}
						<div class="step-content">
							<h3 class="step-title">1. Company Information</h3>
							
							<div class="form-grid">
								<div class="input-group">
									<label for="q1">Q1. Company Name *</label>
									<input id="q1" type="text" bind:value={q1_companyName} placeholder="Your business name" required />
								</div>
								<div class="input-group">
									<label for="q2">Q2. Contact Person *</label>
									<input id="q2" type="text" bind:value={q2_contactPerson} placeholder="Full name of contact person" required />
								</div>
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label for="q3">Q3. Primary Contact Number *</label>
									<input id="q3" type="tel" bind:value={q3_primaryPhone} placeholder="+91 XXXXX XXXXX" required />
								</div>
								<div class="input-group">
									<label for="q4">Q4. Secondary Contact Number *</label>
									<input id="q4" type="tel" bind:value={q4_secondaryPhone} placeholder="+91 XXXXX XXXXX" required />
								</div>
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label for="q5">Q5. Contact Email *</label>
									<input id="q5" type="email" bind:value={q5_contactEmail} placeholder="info@company.com" required />
								</div>
								<div class="input-group">
									<label for="q6">Q6. State / Province *</label>
									<select id="q6" bind:value={q6_state} required>
										<option value="">Select State</option>
										{#each states as st}
											<option value={st}>{st}</option>
										{/each}
									</select>
								</div>
							</div>

							<div class="input-group">
								<label>Q7. Areas Covered * (Select all that apply)</label>
								<div class="checkbox-grid">
									{#each areasList as area}
										<label class="checkbox-item">
											<input type="checkbox" value={area} bind:group={q7_areas} />
											<span>{area}</span>
										</label>
									{/each}
								</div>
								{#if q7_areas.includes('Other')}
									<div class="sub-input-group" style="margin-top: 1rem;">
										<label for="q7_other">Specify Other Area *</label>
										<input id="q7_other" type="text" bind:value={q7_otherArea} placeholder="Enter other coverage area" />
									</div>
								{/if}
							</div>

							<div class="form-grid" style="margin-top: 1.5rem;">
								<div class="input-group">
									<label for="q8">Q8. Website (if any) *</label>
									<input id="q8" type="text" bind:value={q8_website} placeholder="www.yourwebsite.com (or enter 'None')" required />
								</div>
								<div class="input-group">
									<label for="q9">Q9. Instagram Page Link *</label>
									<input id="q9" type="text" bind:value={q9_instagram} placeholder="instagram.com/profile" required />
								</div>
							</div>

							<div class="btn-group">
								<div></div>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 2: BUSINESS PROFILE & SERVICES -->
					{#if currentStep === 2}
						<div class="step-content">
							<h3 class="step-title">2. Business Profile & Services</h3>

							<div class="input-group">
								<label for="q10">Q10. Please describe your company in detail *</label>
								<textarea id="q10" bind:value={q10_description} rows="4" placeholder="Tell us about your history, values, team size, and what you build..." required></textarea>
							</div>

							<div class="input-group">
								<label>Q11. Which classification best describes your business? *</label>
								<div class="radio-group">
									{#each classifications as cls}
										<label class="radio-item">
											<input type="radio" name="classification" value={cls} bind:group={q11_classification} required />
											<span>{cls}</span>
										</label>
									{/each}
								</div>
							</div>

							<div class="input-group">
								<label>Q12. Which services/products does your business offer? * (Select all that apply)</label>
								<div class="checkbox-grid services-checkbox-grid">
									{#each servicesList as service}
										<label class="checkbox-item">
											<input type="checkbox" value={service} bind:group={q12_services} />
											<span>{service}</span>
										</label>
									{/each}
								</div>
								{#if q12_services.includes('Other')}
									<div class="sub-input-group" style="margin-top: 1rem;">
										<label for="q12_other">Specify Other Service *</label>
										<input id="q12_other" type="text" bind:value={q12_otherService} placeholder="Enter other services offered" />
									</div>
								{/if}
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 3: EXPERIENCE & OPERATIONS -->
					{#if currentStep === 3}
						<div class="step-content">
							<h3 class="step-title">3. Experience & Operations</h3>

							{#if q12_services.includes('Catering')}
								<div class="input-group conditional-group">
									<label for="q13">Q13. Catering FSSAI Registration Number *</label>
									<input id="q13" type="text" bind:value={q13_fssai} placeholder="Enter your 14-digit FSSAI Number" required />
								</div>
							{/if}

							<div class="input-group">
								<label for="q14">Q14. How many years have you been in business? *</label>
								<input id="q14" type="number" min="0" bind:value={q14_yearsInBusiness} placeholder="e.g. 5" required />
							</div>

							<div class="input-group">
								<label for="q15">Q15. What are the key features, offers, or specialties that differentiate your business from competitors? *</label>
								<textarea id="q15" bind:value={q15_specialties} rows="4" placeholder="What makes your service unique? (e.g. eco-friendly decor, celebrity makeup artist, etc.)" required></textarea>
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 4: PRICING & COMMISSION -->
					{#if currentStep === 4}
						<div class="step-content">
							<h3 class="step-title">4. Pricing Information</h3>

							<div class="input-group">
								<label>Q16. What is your pricing structure? * (Select all that apply)</label>
								<div class="checkbox-grid">
									{#each pricingList as prc}
										<label class="checkbox-item">
											<input type="checkbox" value={prc} bind:group={q16_pricingStructure} />
											<span>{prc}</span>
										</label>
									{/each}
								</div>
								{#if q16_pricingStructure.includes('Other')}
									<div class="sub-input-group" style="margin-top: 1rem;">
										<label for="q16_other">Specify Other Pricing Structure *</label>
										<input id="q16_other" type="text" bind:value={q16_otherPricing} placeholder="e.g. Custom commission model" />
									</div>
								{/if}
							</div>

							<div class="input-group">
								<label for="q17">Q17. Minimum order/booking value (if applicable) *</label>
								<input id="q17" type="text" bind:value={q17_minBookingValue} placeholder="e.g. ₹50,000 (or enter 'None')" required />
							</div>

							<div class="input-group">
								<label for="q18">Q18. Please provide the price range for your services/packages *</label>
								<input id="q18" type="text" bind:value={q18_priceRange} placeholder="e.g. ₹20,000 - ₹5,00,000" required />
							</div>

							<div class="input-group">
								<label for="q19">Q19. What commission rate or charge are you willing to offer MyFunctionBook (MFB) for bookings made through our platform? *</label>
								<input id="q19" type="text" bind:value={q19_commissionRate} placeholder="e.g. 10% commission per booking" required />
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 5: PORTFOLIO & SUSTAINABILITY -->
					{#if currentStep === 5}
						<div class="step-content">
							<h3 class="step-title">5. Event Experience & Portfolio</h3>

							<div class="input-group">
								<label>Q20. What types of events do you have experience with? * (Select all that apply)</label>
								<div class="checkbox-grid">
									{#each eventTypesList as ev}
										<label class="checkbox-item">
											<input type="checkbox" value={ev} bind:group={q20_eventTypes} />
											<span>{ev}</span>
										</label>
									{/each}
								</div>
								{#if q20_eventTypes.includes('Other Events')}
									<div class="sub-input-group" style="margin-top: 1rem;">
										<label for="q20_other">Specify Other Event Types *</label>
										<input id="q20_other" type="text" bind:value={q20_otherEvent} placeholder="e.g. Fashion shows, Concerts" />
									</div>
								{/if}
							</div>

							<div class="input-group">
								<label for="q21">Q21. Are there any notable success stories or memorable events you would like to share with customers? *</label>
								<textarea id="q21" bind:value={q21_successStories} rows="3" placeholder="Describe one or two standout events you successfully managed..." required></textarea>
							</div>

							<div class="input-group">
								<label for="q22">Q22. Please provide links to your sample work, photos, videos, or client testimonials *</label>
								<textarea id="q22" bind:value={q22_portfolioLinks} rows="3" placeholder="Provide URLs to Website, Instagram, Facebook, YouTube, Google Drive, etc." required></textarea>
							</div>

							<div class="input-group">
								<label for="q23">Q23. Do you incorporate any sustainable or eco-friendly practices in your services or operations? If yes, please explain *</label>
								<textarea id="q23" bind:value={q23_sustainability} rows="3" placeholder="Describe eco-friendly materials, waste reduction, local sourcing practices..." required></textarea>
							</div>

							<div class="input-group">
								<label for="q24">Q24. Is there any other information or comments you would like to share? *</label>
								<textarea id="q24" bind:value={q24_additionalInfo} rows="3" placeholder="Any final details or terms you'd like to list..." required></textarea>
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="submit" class="btn-submit" disabled={isSubmitting}>
									{isSubmitting ? 'Submitting...' : 'Submit Vendor Partnership Inquiry →'}
								</button>
							</div>
						</div>
					{/if}
				</form>
			</div>
		{/if}
	</section>
</div>

<style>
	.page-wrapper {
		min-height: 100vh;
	}

	/* Hero */
	.hero-bg {
		position: relative;
		background-image:
			linear-gradient(135deg, rgba(0, 0, 0, 0.92) 0%, rgba(0, 0, 0, 0.7) 100%),
			url('https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=1600&auto=format&fit=crop');
		background-size: cover;
		background-position: center;
		padding: 8rem 4rem 6rem;
		overflow: hidden;
	}
	.hero-bg::before {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(ellipse at 30% 50%, rgba(212, 175, 55, 0.08) 0%, transparent 60%);
	}
	.hero-content {
		position: relative;
		max-width: 700px;
	}
	.eyebrow {
		display: block;
		font-size: 0.7rem;
		letter-spacing: 4px;
		text-transform: uppercase;
		color: var(--accent-gold, #d4af37);
		margin-bottom: 1.5rem;
	}
	.hero-content h1 {
		font-family: var(--font-serif, Georgia, serif);
		font-size: 4rem;
		line-height: 1.1;
		color: #fff;
		margin-bottom: 1.5rem;
		font-weight: normal;
	}
	.gold {
		color: var(--accent-gold, #d4af37);
	}
	.hero-content p {
		color: rgba(255, 255, 255, 0.75);
		font-size: 1.1rem;
		line-height: 1.6;
		max-width: 550px;
	}

	/* Form Section */
	.form-section {
		max-width: 860px;
		margin: 0 auto;
		padding: 5rem 4rem;
	}

	/* Form Container */
	.form-container {
		background: var(--card-bg, #fff);
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 12px;
		padding: 3rem;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
	}
	.form-header {
		margin-bottom: 2.5rem;
		text-align: center;
	}
	.form-header h2 {
		font-size: 1.8rem;
		margin-bottom: 0.5rem;
		color: var(--text-primary, #111);
	}
	.form-header p {
		color: var(--text-secondary, #888);
		font-size: 0.9rem;
	}

	/* Step Progress Indicator */
	.steps-progress {
		display: flex;
		justify-content: space-between;
		align-items: center;
		position: relative;
		margin-bottom: 3.5rem;
		padding: 0 1.5rem;
	}
	.steps-progress::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 1.5rem;
		right: 1.5rem;
		height: 2px;
		background: rgba(0, 0, 0, 0.08);
		z-index: 1;
		transform: translateY(-50%);
	}
	.progress-bar-fill {
		position: absolute;
		top: 50%;
		left: 1.5rem;
		height: 2px;
		background: var(--accent-gradient, linear-gradient(135deg, #d4af37, #b8962e));
		z-index: 2;
		transform: translateY(-50%);
		transition: width 0.4s cubic-bezier(0.25, 1, 0.5, 1);
	}
	.steps-nodes {
		display: flex;
		justify-content: space-between;
		width: 100%;
		position: relative;
		z-index: 3;
	}
	.step-node {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--bg-color, #f9f9f9);
		border: 2px solid rgba(0, 0, 0, 0.1);
		color: var(--text-secondary, #666);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 0.9rem;
		font-weight: bold;
		transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
	}
	.step-node.active {
		border-color: var(--accent-gold);
		color: #fff;
		box-shadow: 0 0 12px var(--accent-glow);
		background: var(--accent-gradient);
	}
	.step-node.completed {
		border-color: var(--accent-gold);
		background: var(--accent-gold);
		color: #fff;
	}

	.step-title {
		font-size: 1.4rem;
		margin-bottom: 2rem;
		color: var(--accent-gold);
		border-bottom: 1px solid var(--card-border);
		padding-bottom: 0.75rem;
	}

	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
	}
	.input-group {
		margin-bottom: 1.75rem;
	}
	.sub-input-group {
		padding-left: 1rem;
		border-left: 2px solid var(--accent-gold);
		animation: slideDown 0.3s ease-out;
	}
	.conditional-group {
		background: rgba(212, 175, 55, 0.03);
		padding: 1.5rem;
		border-radius: 6px;
		border: 1px dashed rgba(212, 175, 55, 0.25);
		animation: slideDown 0.35s ease-out;
	}

	@keyframes slideDown {
		from { opacity: 0; transform: translateY(-10px); }
		to { opacity: 1; transform: translateY(0); }
	}

	.input-group label,
	.sub-input-group label {
		display: block;
		font-size: 0.7rem;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		color: var(--text-secondary, #888);
		margin-bottom: 0.6rem;
		font-weight: 600;
	}
	.input-group input,
	.input-group select,
	.input-group textarea,
	.sub-input-group input {
		width: 100%;
		background: transparent;
		border: none;
		border-bottom: 1.5px solid #b0aea8;
		padding: 0.75rem 0.5rem;
		color: var(--text-primary, #333);
		font-family: var(--font-sans, sans-serif);
		font-size: 0.95rem;
		outline: none;
		transition: border-color 0.3s ease;
		box-sizing: border-box;
	}
	.input-group textarea {
		border: 1.5px solid #b0aea8;
		border-radius: 6px;
		padding: 0.75rem;
		resize: vertical;
	}
	.input-group input:focus,
	.input-group select:focus,
	.input-group textarea:focus,
	.sub-input-group input:focus {
		border-color: var(--accent-gold, #d4af37);
	}
	.input-group input::placeholder,
	.input-group textarea::placeholder {
		color: #b0aea8;
	}
	.input-group select {
		appearance: none;
		cursor: pointer;
		background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
		background-repeat: no-repeat;
		background-position: right 0.5rem center;
		background-size: 1.1rem;
		padding-right: 2rem;
	}

	/* Checkbox / Radio Grids */
	.checkbox-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
		gap: 0.75rem;
		background: rgba(0,0,0,0.02);
		padding: 1.25rem;
		border-radius: 6px;
		border: 1px solid var(--card-border);
		max-height: 250px;
		overflow-y: auto;
	}
	.services-checkbox-grid {
		grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		max-height: 400px;
	}
	.checkbox-item,
	.radio-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-size: 0.9rem;
		color: var(--text-primary);
		padding: 0.25rem 0;
	}
	.checkbox-item input[type="checkbox"],
	.radio-item input[type="radio"] {
		accent-color: var(--accent-gold);
		width: 16px;
		height: 16px;
		cursor: pointer;
	}

	.radio-group {
		display: flex;
		gap: 2rem;
		background: rgba(0,0,0,0.02);
		padding: 1rem 1.25rem;
		border-radius: 6px;
		border: 1px solid var(--card-border);
	}

	/* Buttons Group */
	.btn-group {
		display: flex;
		justify-content: space-between;
		gap: 1.5rem;
		margin-top: 2.5rem;
		border-top: 1px solid var(--card-border);
		padding-top: 1.75rem;
	}
	.btn-back {
		flex: 1;
		padding: 1.1rem;
		background: transparent;
		border: 1px solid rgba(0, 0, 0, 0.15);
		color: var(--text-secondary);
		font-family: var(--font-sans, sans-serif);
		font-size: 0.9rem;
		font-weight: 700;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		border-radius: 4px;
		cursor: pointer;
		transition: all 0.3s ease;
	}
	.btn-back:hover {
		border-color: var(--accent-gold);
		color: var(--accent-gold);
	}
	.btn-next,
	.btn-submit {
		flex: 1.5;
		padding: 1.1rem;
		background: var(--accent-gradient, linear-gradient(135deg, #d4af37, #b8962e));
		border: none;
		color: #fff;
		font-family: var(--font-sans, sans-serif);
		font-size: 0.9rem;
		font-weight: 700;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		border-radius: 4px;
		cursor: pointer;
		transition: opacity 0.3s ease, transform 0.2s ease;
		text-align: center;
	}
	.btn-next:hover,
	.btn-submit:hover:not(:disabled) {
		opacity: 0.9;
		transform: translateY(-1px);
	}
	.btn-submit:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	/* Success Card */
	.success-card {
		background: var(--card-bg, #fff);
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 12px;
		padding: 4rem 3rem;
		text-align: center;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
	}
	.success-icon {
		width: 64px;
		height: 64px;
		background: var(--accent-gold, #d4af37);
		color: #fff;
		font-size: 1.8rem;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin: 0 auto 1.5rem;
	}
	.success-card h2 {
		font-size: 2rem;
		margin-bottom: 1rem;
	}
	.success-card p {
		color: var(--text-secondary, #888);
		line-height: 1.6;
		margin-bottom: 2rem;
	}
	.btn-primary {
		display: inline-block;
		padding: 0.9rem 2.5rem;
		background: var(--accent-gradient, linear-gradient(135deg, #d4af37, #b8962e));
		color: #fff;
		text-decoration: none;
		font-weight: 700;
		letter-spacing: 1px;
		font-size: 0.85rem;
		text-transform: uppercase;
		border-radius: 4px;
		transition: opacity 0.2s;
	}
	.btn-primary:hover {
		opacity: 0.9;
	}

	@media (max-width: 1024px) {
		.form-section {
			padding: 3rem 2rem;
		}
		.hero-bg {
			padding: 6rem 2rem 4rem;
		}
		.hero-content h1 {
			font-size: 2.8rem;
		}
		.form-grid {
			grid-template-columns: 1fr;
		}
		.radio-group {
			flex-direction: column;
			gap: 0.75rem;
		}
	}
	@media (max-width: 600px) {
		.hero-content h1 {
			font-size: 2rem;
		}
		.form-container {
			padding: 2rem 1.5rem;
		}
	}
</style>
