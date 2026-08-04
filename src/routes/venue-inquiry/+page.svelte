<script lang="ts">
	import { databases } from '$lib/appwrite';
	import { ID } from 'appwrite';
	import { toast } from '$lib/stores/toast';

	// Step control
	let currentStep = $state(1);
	let isSubmitting = $state(false);
	let isSubmitted = $state(false);

	// Basic Details
	let venueName = $state('');
	let contactPerson = $state('');
	let mobileNumber = $state('');
	let emailAddress = $state('');
	let address = $state('');
	let googleMapsLink = $state('');

	// Venue Information
	let venueType = $state('');
	let indoorOutdoor = $state('');
	let guestCapacity = $state('');
	let seatingCapacity = $state('');
	let diningCapacity = $state('');

	// Accessibility
	let distanceAirport = $state('');
	let distanceRailway = $state('');

	// Parking & Rooms
	let carParkingCapacity = $state('');
	let busParking = $state(''); // Yes / No
	let numberOfRooms = $state('');
	let bridalRoom = $state(''); // Yes / No

	// Pricing
	let startingRental = $state('');
	let advanceRequired = $state('');
	let cancellationPolicy = $state('');

	// Facilities (Checkboxes)
	let facilities = $state<string[]>([]);

	const facilitiesList = [
		'AC Hall',
		'Power Backup',
		'Lift',
		'Wheelchair Access',
		'Wi-Fi',
		'CCTV',
		'Kitchen',
		'Dining Hall'
	];

	function showErr(msg: string): boolean {
		toast.show(msg, 'error');
		return false;
	}

	function validateStep(step: number): boolean {
		if (step === 1) {
			if (!venueName.trim()) return showErr('Venue Name is required.');
			if (!contactPerson.trim()) return showErr('Contact Person is required.');
			if (!mobileNumber.trim()) return showErr('Mobile Number is required.');
			if (!emailAddress.trim()) return showErr('Email Address is required.');
			if (!address.trim()) return showErr('Address is required.');
			if (!googleMapsLink.trim()) return showErr('Google Maps Link is required.');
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
🏛️ MYFUNCTIONBOOK (MYFB) VENUE REGISTRATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 1. BASIC DETAILS
• Venue Name: ${venueName}
• Contact Person: ${contactPerson}
• Mobile Number: ${mobileNumber}
• Email: ${emailAddress}
• Address: ${address}
• Google Maps Link: ${googleMapsLink}

🏰 2. VENUE INFORMATION
• Venue Type: ${venueType}
• Indoor / Outdoor / Both: ${indoorOutdoor}
• Guest Capacity (Min-Max): ${guestCapacity}
• Seating Capacity: ${seatingCapacity}
• Dining Capacity: ${diningCapacity}

🛣️ 3. ACCESSIBILITY
• Distance from Airport: ${distanceAirport}
• Distance from Railway Station: ${distanceRailway}

🚗 4. PARKING & ROOMS
• Car Parking Capacity: ${carParkingCapacity}
• Bus Parking: ${busParking}
• Number of Rooms: ${numberOfRooms}
• Bridal Room: ${bridalRoom}

💰 5. PRICING
• Starting Rental: ${startingRental}
• Advance Required: ${advanceRequired}
• Cancellation Policy: ${cancellationPolicy}

✨ 6. FACILITIES
• Facilities Available: ${facilities.length > 0 ? facilities.join(', ') : 'None'}`;
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!validateStep(4)) return;

		isSubmitting = true;
		try {
			const formattedMessage = formatMessageBody();
			await databases.createDocument('6a28694e0011040384f9', 'Contacts', ID.unique(), {
				name: `${venueName} (${contactPerson})`,
				email: emailAddress,
				phone: mobileNumber,
				message: formattedMessage
			});
			isSubmitted = true;
			window.scrollTo({ top: 0, behavior: 'smooth' });
		} catch (err) {
			console.error(err);
			toast.show('Submission failed. Please try again.', 'error');
		}
		isSubmitting = false;
	}
</script>

<svelte:head>
	<title>Venue Registration Form — Event Bright</title>
	<meta
		name="description"
		content="MyFunctionBook Venue Registration Form for Event Bright."
	/>
</svelte:head>

<div class="page-wrapper">
	<!-- Hero -->
	<div class="hero-bg">
		<div class="hero-overlay"></div>
		<div class="hero-content">
			<span class="eyebrow">PARTNER WITH US</span>
			<h1>Venue <span class="gold">Registration</span></h1>
			<p>
				MyFunctionBook (MyFB) Venue Registration Form. Submit your venue details to be featured across our platform.
			</p>
		</div>
	</div>

	<!-- Form Section -->
	<section class="form-section">
		{#if isSubmitted}
			<div class="success-card">
				<div class="success-icon">✓</div>
				<h2>Registration Submitted!</h2>
				<p>
					Thank you for registering your venue with Event Bright. Our team will review your details and get back to you shortly.
				</p>
				<a href="/" class="btn-primary">Back to Home</a>
			</div>
		{:else}
			<div class="form-container">
				<div class="form-header">
					<h2>MyFunctionBook Venue Registration</h2>
					<p>Step {currentStep} of 4 — All questions are mandatory</p>
				</div>

				<!-- Step Progress Bar -->
				<div class="steps-progress">
					<div class="progress-bar-fill" style="width: {((currentStep - 1) / 3) * 100}%"></div>
					<div class="steps-nodes">
						{#each [1, 2, 3, 4] as step}
							<div class="step-node {currentStep === step ? 'active' : ''} {currentStep > step ? 'completed' : ''}">
								{step}
							</div>
						{/each}
					</div>
				</div>

				<form onsubmit={handleSubmit} class="inquiry-form">
					<!-- STEP 1: BASIC DETAILS -->
					{#if currentStep === 1}
						<div class="step-content">
							<h3 class="step-title">1. Basic Details</h3>
							
							<div class="form-grid">
								<div class="input-group">
									<label>Venue Name *</label>
									<input type="text" bind:value={venueName} placeholder="Your venue name" required />
								</div>
								<div class="input-group">
									<label>Contact Person *</label>
									<input type="text" bind:value={contactPerson} placeholder="Full name of contact person" required />
								</div>
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label>Mobile Number *</label>
									<input type="tel" bind:value={mobileNumber} placeholder="+91 XXXXX XXXXX" required />
								</div>
								<div class="input-group">
									<label>Email Address *</label>
									<input type="email" bind:value={emailAddress} placeholder="email@example.com" required />
								</div>
							</div>

							<div class="input-group">
								<label>Address *</label>
								<textarea bind:value={address} rows="3" placeholder="Full postal address" required></textarea>
							</div>

							<div class="input-group">
								<label>Google Maps Link *</label>
								<input type="text" bind:value={googleMapsLink} placeholder="https://goo.gl/maps/..." required />
							</div>

							<div class="btn-group">
								<div></div>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 2: VENUE INFORMATION -->
					{#if currentStep === 2}
						<div class="step-content">
							<h3 class="step-title">2. Venue Information</h3>

							<div class="form-grid">
								<div class="input-group">
									<label>Venue Type</label>
									<input type="text" bind:value={venueType} placeholder="e.g. Banquet, Lawn, Convention Center" />
								</div>
								<div class="input-group">
									<label>Indoor / Outdoor / Both</label>
									<select bind:value={indoorOutdoor}>
										<option value="">Select Option</option>
										<option value="Indoor">Indoor</option>
										<option value="Outdoor">Outdoor</option>
										<option value="Both">Both</option>
									</select>
								</div>
							</div>

							<div class="input-group">
								<label>Guest Capacity (Min–Max)</label>
								<input type="text" bind:value={guestCapacity} placeholder="e.g. 50 - 500" />
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label>Seating Capacity</label>
									<input type="text" bind:value={seatingCapacity} placeholder="e.g. 300" />
								</div>
								<div class="input-group">
									<label>Dining Capacity</label>
									<input type="text" bind:value={diningCapacity} placeholder="e.g. 150" />
								</div>
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 3: ACCESSIBILITY, PARKING & ROOMS -->
					{#if currentStep === 3}
						<div class="step-content">
							<h3 class="step-title">3. Accessibility, Parking & Rooms</h3>

							<div class="form-grid">
								<div class="input-group">
									<label>Distance from Airport</label>
									<input type="text" bind:value={distanceAirport} placeholder="e.g. 15 km" />
								</div>
								<div class="input-group">
									<label>Distance from Railway Station</label>
									<input type="text" bind:value={distanceRailway} placeholder="e.g. 5 km" />
								</div>
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label>Car Parking Capacity</label>
									<input type="text" bind:value={carParkingCapacity} placeholder="e.g. 100 Cars" />
								</div>
								<div class="input-group">
									<label>Bus Parking</label>
									<div class="radio-group">
										<label class="radio-item"><input type="radio" value="Yes" bind:group={busParking} /> <span>Yes</span></label>
										<label class="radio-item"><input type="radio" value="No" bind:group={busParking} /> <span>No</span></label>
									</div>
								</div>
							</div>

							<div class="form-grid">
								<div class="input-group">
									<label>Number of Rooms</label>
									<input type="number" min="0" bind:value={numberOfRooms} placeholder="e.g. 4" />
								</div>
								<div class="input-group">
									<label>Bridal Room</label>
									<div class="radio-group">
										<label class="radio-item"><input type="radio" value="Yes" bind:group={bridalRoom} /> <span>Yes</span></label>
										<label class="radio-item"><input type="radio" value="No" bind:group={bridalRoom} /> <span>No</span></label>
									</div>
								</div>
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="button" onclick={nextStep} class="btn-next">Next Step →</button>
							</div>
						</div>
					{/if}

					<!-- STEP 4: PRICING & FACILITIES -->
					{#if currentStep === 4}
						<div class="step-content">
							<h3 class="step-title">4. Pricing & Facilities</h3>

							<div class="form-grid">
								<div class="input-group">
									<label>Starting Rental</label>
									<input type="text" bind:value={startingRental} placeholder="e.g. ₹50,000 / day" />
								</div>
								<div class="input-group">
									<label>Advance Required</label>
									<input type="text" bind:value={advanceRequired} placeholder="e.g. 50%" />
								</div>
							</div>

							<div class="input-group">
								<label>Cancellation Policy</label>
								<textarea bind:value={cancellationPolicy} rows="2" placeholder="Describe cancellation terms"></textarea>
							</div>

							<div class="input-group">
								<label>Facilities Available (Select all that apply)</label>
								<div class="checkbox-grid">
									{#each facilitiesList as fac}
										<label class="checkbox-item">
											<input type="checkbox" value={fac} bind:group={facilities} />
											<span>{fac}</span>
										</label>
									{/each}
								</div>
							</div>

							<div class="btn-group">
								<button type="button" onclick={prevStep} class="btn-back">← Back</button>
								<button type="submit" class="btn-submit" disabled={isSubmitting}>
									{isSubmitting ? 'Submitting...' : 'Submit Venue Registration →'}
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
			url('https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=1600&auto=format&fit=crop');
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

	.input-group label {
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
	.input-group textarea {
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
	.input-group textarea:focus {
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
		grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
		gap: 1rem;
		margin-top: 0.5rem;
	}
	.checkbox-item,
	.radio-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		cursor: pointer;
		color: var(--text-primary);
		font-size: 0.95rem;
	}
	.checkbox-item input[type='checkbox'],
	.radio-item input[type='radio'] {
		appearance: none;
		-webkit-appearance: none;
		width: 20px;
		height: 20px;
		border: 1.5px solid #b0aea8;
		border-radius: 4px;
		background: transparent;
		cursor: pointer;
		position: relative;
		transition: all 0.2s ease;
		padding: 0;
	}
	.radio-item input[type='radio'] {
		border-radius: 50%;
	}
	.checkbox-item input[type='checkbox']:checked,
	.radio-item input[type='radio']:checked {
		background: var(--accent-gradient);
		border-color: transparent;
	}
	.checkbox-item input[type='checkbox']:checked::after {
		content: '✓';
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		color: white;
		font-size: 0.8rem;
		font-weight: bold;
	}
	.radio-item input[type='radio']:checked::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		width: 8px;
		height: 8px;
		background: white;
		border-radius: 50%;
	}
	.radio-group {
		display: flex;
		gap: 2rem;
		margin-top: 0.5rem;
	}

	/* Buttons */
	.btn-group {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid var(--card-border);
	}
	.btn-back {
		background: transparent;
		border: 1px solid var(--card-border);
		padding: 0.8rem 1.5rem;
		border-radius: 6px;
		color: var(--text-secondary);
		font-weight: bold;
		cursor: pointer;
		transition: all 0.3s ease;
	}
	.btn-back:hover {
		background: rgba(0, 0, 0, 0.05);
		color: var(--text-primary);
	}
	.btn-next,
	.btn-submit {
		background: var(--accent-gradient);
		color: #fff;
		border: none;
		padding: 0.8rem 2rem;
		border-radius: 6px;
		font-weight: bold;
		font-size: 1rem;
		cursor: pointer;
		box-shadow: 0 4px 15px var(--accent-glow);
		transition: all 0.3s ease;
	}
	.btn-next:hover,
	.btn-submit:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 20px var(--accent-glow);
	}
	.btn-submit:disabled {
		opacity: 0.6;
		cursor: not-allowed;
		transform: none;
	}

	/* Success State */
	.success-card {
		text-align: center;
		background: var(--card-bg, #fff);
		padding: 4rem 2rem;
		border-radius: 12px;
		border: 1px solid var(--card-border);
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
	}
	.success-icon {
		width: 80px;
		height: 80px;
		background: var(--accent-gradient);
		color: #fff;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 2.5rem;
		margin: 0 auto 2rem;
		box-shadow: 0 10px 30px var(--accent-glow);
	}
	.success-card h2 {
		font-family: var(--font-serif);
		font-size: 2.5rem;
		margin-bottom: 1rem;
		color: var(--text-primary);
	}
	.success-card p {
		color: var(--text-secondary);
		font-size: 1.1rem;
		line-height: 1.6;
		max-width: 600px;
		margin: 0 auto 2.5rem;
	}

	@media (max-width: 768px) {
		.hero-content h1 {
			font-size: 2.5rem;
		}
		.form-section {
			padding: 3rem 1.5rem;
		}
		.form-container {
			padding: 2rem 1.5rem;
		}
		.form-grid {
			grid-template-columns: 1fr;
			gap: 1rem;
		}
		.checkbox-grid {
			grid-template-columns: 1fr;
		}
		.btn-group {
			flex-direction: column-reverse;
			gap: 1rem;
		}
		.btn-group button {
			width: 100%;
		}
	}
</style>
