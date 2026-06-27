<script lang="ts">
	import { onMount, untrack, tick } from 'svelte';
	import { gsap } from 'gsap';
	import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
	import ImageMarquee from './ImageMarquee.svelte';
	import Intimate from './Intimate.svelte';
	import localVendorsData from '$lib/vendors.json';
	import { databases } from '$lib/appwrite';
	import { Query } from 'appwrite';
	import { toast } from '$lib/stores/toast';
	import {
		UtensilsCrossed,
		Camera,
		Sparkles,
		Music2,
		Building2,
		RefreshCw,
		Gem,
		Users,
		MapPin,
		CalendarDays,
		Scissors,
		Wand2,
		CheckCircle2,
		TriangleAlert,
		Car,
		Mic
	} from '@lucide/svelte';

	const DATABASE_ID = '6a28694e0011040384f9';
	const COLLECTION_ID = '6a2972fe00315904ddee';
	let vendorsData = $state(localVendorsData);

	let formCard: HTMLElement;
	let isGenerating = $state(false);
	let showResults = $state(false);

	let selectedBudgetTier = $state('');
	let selectedCity = $state('');
	let selectedTradition = $state('');
	let selectedDiet = $state('');
	let selectedDate = $state('');
	let guestCount = $state(150);
	let settingsBudgetRanges = $state({
		budget: { min: 0, max: 30000 },
		standard: { min: 30000, max: 100000 },
		semiPremium: { min: 100000, max: 300000 },
		premium: { min: 300000, max: 1000000 },
		luxury: { min: 1000000, max: Infinity }
	});
	let matchedVendors = $state<any[]>([]);
	let recommendedVendors = $state<any[]>([]);
	let activeFilter = $state('Recommended');
	let selectedVendors = $state<Record<string, any>>({});
	let showConsultationForm = $state(false);
	let consultationSubmitted = $state(false);
	let leadDetails = $state({ name: '', phone: '', email: '', address: '', requirements: '' });

	function selectVendor(vendor: any) {
		selectedVendors[vendor.Category] = vendor;
	}

	async function goToConsultation() {
		showConsultationForm = true;
		await tick();
		setTimeout(() => {
			document.getElementById('consultation-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}, 100);
	}

	function getNumericPrice(vendor: any) {
		if (!vendor) return 0;
		const resolvedStr = resolvePrice(vendor.Price, selectedBudgetTier);
		if (!resolvedStr) return 0;

		const num = parseInt(resolvedStr.replace(/\D/g, ''));
		if (isNaN(num)) return 0;

		if (vendor.Category === 'Catering' && resolvedStr.includes('/plate')) {
			return num * (guestCount || 0);
		}
		return num;
	}

	let cateringCost = $derived(addedServices.includes('Catering') ? getNumericPrice(selectedVendors['Catering']) : 0);
	let photographyCost = $derived(addedServices.includes('Photography') ? getNumericPrice(selectedVendors['Photography']) : 0);
	let decorationCost = $derived(addedServices.includes('Event Decoration') ? getNumericPrice(selectedVendors['Event Decoration']) : 0);
	let makeupCost = $derived(addedServices.includes('Makeup') ? getNumericPrice(selectedVendors['Makeup']) : 0);
	let carRentalCost = $derived(addedServices.includes('Car Rental') ? getNumericPrice(selectedVendors['Car Rental']) : 0);
	let fusionCost = $derived(addedServices.includes('Fusion & DJs') ? getNumericPrice(selectedVendors['Fusion & DJs']) : 0);
	let coordinatorCost = $derived(addedServices.includes('Event Coordinator') ? getNumericPrice(selectedVendors['Event Coordinator']) : 0);
	let anchorCost = $derived(addedServices.includes('Anchor') ? getNumericPrice(selectedVendors['Anchor']) : 0);
	let totalCost = $derived(cateringCost + photographyCost + decorationCost + makeupCost + carRentalCost + fusionCost + coordinatorCost + anchorCost);
	let selectedBudgetMax = $derived.by(() => {
		let t = selectedBudgetTier ? selectedBudgetTier.replace('-', '').toLowerCase() : '';
		if (t === 'budget') return settingsBudgetRanges.budget.max;
		if (t === 'standard') return settingsBudgetRanges.standard.max;
		if (t === 'semipremium') return settingsBudgetRanges.semiPremium.max;
		if (t === 'premium') return settingsBudgetRanges.premium.max;
		if (t === 'luxury') return settingsBudgetRanges.luxury.min; // Use min since max is Infinity
		if (t === 'intimate') return 250000;
		return 0;
	});

	let percent = $derived(
		selectedBudgetMax > 0 ? Math.min(100, Math.round((totalCost / selectedBudgetMax) * 100)) : 0
	);

	import { ID } from 'appwrite';

	async function submitConsultation() {
		try {
			await databases.createDocument(DATABASE_ID, 'Consultations', ID.unique(), {
				name: leadDetails.name,
				phone: leadDetails.phone,
				email: leadDetails.email,
				address: leadDetails.address,
				requirements: `━━━━━━━━━━━━━━━━━━━━━
💰 BUDGET & ALLOCATION
━━━━━━━━━━━━━━━━━━━━━
• Total Estimated Budget: ₹${totalCost.toLocaleString('en-IN')}
• Guest Count: ${guestCount}

	[ Cost Breakdown ]
	${addedServices.includes('Catering') ? `• Catering Est: ₹${cateringCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Photography') ? `• Photography Est: ₹${photographyCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Event Decoration') ? `• Decoration Est: ₹${decorationCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Makeup') ? `• Makeup Est: ₹${makeupCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Car Rental') ? `• Car Rental Est: ₹${carRentalCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Fusion & DJs') ? `• Fusion & DJs Est: ₹${fusionCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Event Coordinator') ? `• Coordinator Est: ₹${coordinatorCost.toLocaleString('en-IN')}\n` : ''}${addedServices.includes('Anchor') ? `• Anchor Est: ₹${anchorCost.toLocaleString('en-IN')}\n` : ''}

━━━━━━━━━━━━━━━━━━━━━
📅 EVENT DETAILS
━━━━━━━━━━━━━━━━━━━━━
• Event Date: ${selectedDate || 'Not specified'}
${addedOtherServices.length > 0 ? `\n━━━━━━━━━━━━━━━━━━━━━\n✨ ADD-ON SERVICES REQUESTED\n━━━━━━━━━━━━━━━━━━━━━\n• ${addedOtherServices.join('\n• ')}\n` : ''}
━━━━━━━━━━━━━━━━━━━━━
✍️ CLIENT NOTE
━━━━━━━━━━━━━━━━━━━━━
${leadDetails.requirements || 'No specific notes added.'}`,
				selectedVendors: JSON.stringify(selectedVendors).substring(0, 4999),
				budgetTier: selectedBudgetTier,
				city: selectedCity,
				tradition: selectedTradition,
				diet: selectedDiet,
				guestCount: String(guestCount)
			});
			consultationSubmitted = true;
		} catch (e) {
			console.error(e);
			toast.show('Failed to submit consultation. Please try again.', 'error');
		}
	}

	function formatRange(min: any, max: any) {
		const minVal = Number(min);
		const maxVal = Number(max);
		if (!minVal && maxVal) return `Up to ₹${maxVal.toLocaleString('en-IN')}`;
		if (minVal && (!maxVal || maxVal === Infinity))
			return `Above ₹${minVal.toLocaleString('en-IN')}`;
		if (minVal && maxVal)
			return `₹${minVal.toLocaleString('en-IN')} - ₹${maxVal.toLocaleString('en-IN')}`;
		return '';
	}

	function getTierLabel(tier: string) {
		if (!tier) return 'Custom Wedding';
		if (tier === 'standard') return 'Moderate Wedding';
		return (
			tier
				.split('-')
				.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
				.join(' ') + ' Wedding'
		);
	}

	function formatDate(dateStr: string) {
		if (!dateStr) return 'Not Specified';
		try {
			const date = new Date(dateStr);
			const day = date.getDate();
			const months = [
				'Jan',
				'Feb',
				'Mar',
				'Apr',
				'May',
				'Jun',
				'Jul',
				'Aug',
				'Sep',
				'Oct',
				'Nov',
				'Dec'
			];
			const month = months[date.getMonth()];
			const year = date.getFullYear();
			return `${day} ${month} ${year}`;
		} catch (e) {
			return dateStr;
		}
	}

	function resolvePrice(priceStr: string, tier: string) {
		if (!priceStr) return '';
		try {
			if (priceStr.includes('{')) {
				const pObj = JSON.parse(priceStr);
				if (!tier) return (Object.values(pObj)[0] as string) || '';
				let tierClean = tier.replace('-', '').toLowerCase();

				if (pObj[tierClean]) return pObj[tierClean] || '';
				if (tierClean === 'standard' && pObj['budget']) return pObj['budget'] || '';
				if (tierClean === 'semipremium' && pObj['standard']) return pObj['standard'] || '';
				if (tierClean === 'premium' && pObj['semipremium']) return pObj['semipremium'] || '';
				if (tierClean === 'luxury' && pObj['premium']) return pObj['premium'] || '';

				return (Object.values(pObj)[0] as string) || '';
			}
			return priceStr || '';
		} catch (e) {
			return priceStr || '';
		}
	}

	function formatLocationDisplay(locationStr: string, selected: string): string {
		if (!locationStr) return 'Various Locations';
		const locs = locationStr.split(',').map((s) => s.trim());
		if (locs.length <= 2) return locs.join(', ');

		let displayLocs = locs.slice(0, 2);
		if (selected && selected !== 'Anywhere In India') {
			const selectedIdx = locs.findIndex((l) => l.toLowerCase() === selected.toLowerCase());
			if (selectedIdx !== -1) {
				displayLocs = [locs[selectedIdx]];
				const nextIdx = selectedIdx === 0 ? 1 : 0;
				displayLocs.push(locs[nextIdx]);
			}
		}
		
		return `${displayLocs.join(', ')} +${locs.length - 2} more`;
	}

	function getPhotographyFeatures(vendor: any): string[] {
		const rating = parseFloat(vendor.starRating || '4.5');
		const priceStr = resolvePrice(vendor.Price, selectedBudgetTier) || '';
		// Extract numbers from price string (e.g. "₹50,000" -> 50000)
		const price = parseInt(priceStr.replace(/[^\d]/g, '')) || 0;

		let features: string[] = [];

		// Premium / High Rating Photography
		if (price >= 75000 || rating >= 4.8) {
			features = [
				'Drone Shoot Included',
				'Cinematic Wedding Film',
				'Premium Coffee Table Album',
				'Unlimited Candid Shots'
			];
		}
		// Standard / Mid Range Photography
		else if (price >= 40000 || rating >= 4.6) {
			features = [
				'2 Lead Photographers',
				'1 Min Teaser Video',
				'Premium Photo Album',
				'Candid + Traditional Shots'
			];
		}
		// Budget Photography
		else {
			features = [
				'1 Lead Photographer',
				'Standard Photo Book',
				'Traditional Videography',
				'High-Res Digital Delivery'
			];
		}

		return features.slice(0, 4);
	}

	$effect(() => {
		// React to layout changes
		const _results = showResults;
		const _filter = activeFilter;
		const _form = showConsultationForm;
		const _submitted = consultationSubmitted;

		// Defer the refresh so that Svelte finishes rendering and DOM reflow occurs
		setTimeout(() => {
			if (typeof window !== 'undefined' && ScrollTrigger) {
				ScrollTrigger.refresh();
			}
		}, 150);
	});

	$effect(() => {
		// Watch form fields for changes
		const _b = selectedBudgetTier;
		const _c = selectedCity;
		const _t = selectedTradition;
		const _d = selectedDiet;

		// Reset results if any inputs change
		untrack(() => {
			showResults = false;
			showConsultationForm = false;
		});
	});

	let allLocations = $derived(
		vendorsData
			.flatMap((v) => (v.Location ? v.Location.split(',').map((l: string) => l.trim()) : []))
			.filter(Boolean)
	);
	let uniqueCities = $derived([...new Set(allLocations)].sort());

	let essentialServices = $state<any[]>([]);

	let addedServices = $state<string[]>([]);
	let serviceStatusMessage = $state('');
	
	let otherServicesList = ['Invitation Cards', 'Loan Assistance', 'Jewellery', 'Bride & Groom Dress Rental', 'Group Dress Rental'];
	let addedOtherServices = $state<string[]>([]);

	function toggleOtherService(serviceName: string) {
		if (addedOtherServices.includes(serviceName)) {
			addedOtherServices = addedOtherServices.filter((s) => s !== serviceName);
		} else {
			addedOtherServices = [...addedOtherServices, serviceName];
		}
	}
	let previousBudgetTier = $state('');

	$effect(() => {
		if (selectedBudgetTier && selectedBudgetTier !== previousBudgetTier) {
			previousBudgetTier = selectedBudgetTier;
			
			let defaults = ['Catering', 'Event Decoration', 'Photography'];
			
			if (selectedBudgetTier === 'standard') {
				defaults.push('Makeup');
			} else if (['semi-premium', 'premium', 'luxury'].includes(selectedBudgetTier)) {
				defaults.push('Makeup', 'Fusion & DJs');
			}
			
			addedServices = defaults;
			serviceStatusMessage = '';
		}
	});

	function toggleService(serviceName: string) {
		if (addedServices.includes(serviceName)) {
			addedServices = addedServices.filter((s) => s !== serviceName);
			serviceStatusMessage = `Removed ${serviceName}. Budget freed up!`;
		} else {
			if (!selectedBudgetTier) {
				serviceStatusMessage = 'Please select a budget option first.';
				return;
			}
			if (selectedBudgetTier === 'intimate') {
				serviceStatusMessage = `⚠️ Intimate Wedding is an exclusive EventBright full-service package. Individual services cannot be modified.`;
				return;
			}

			const service = essentialServices.find((s) => s.name === serviceName);
			if (!service) return;

			const currentTotal = addedServices.reduce((sum, sName) => {
				return sum + getEstimatedTierCost(sName);
			}, 0);

			const projectedAddCost = getEstimatedTierCost(serviceName);

			if (currentTotal + projectedAddCost > selectedBudgetMax && selectedBudgetTier !== 'luxury') {
				serviceStatusMessage = `⚠️ Cannot add ${serviceName}. Exceeds your maximum budget of ₹${selectedBudgetMax.toLocaleString('en-IN')}. Please remove other services first.`;
				return;
			}

			addedServices = [...addedServices, serviceName];
			serviceStatusMessage = `✅ ${serviceName} has been added successfully!`;
		}
	}

	function getEstimatedTierCost(serviceName: string) {
		let options = vendorsData.filter(v => v.Category === serviceName);
		
		let tierStr = selectedBudgetTier ? selectedBudgetTier.replace(/[-\s]/g, '').toLowerCase() : '';
		
		let tierOptions = options.filter(v => {
			if (tierStr === 'intimate') return true;
			let vendorTiers = (v['Budget Tier'] || '').split(',').map((t: string) => t.replace(/[-\s]/g, '').toLowerCase());
			return vendorTiers.includes(tierStr);
		});

		if (tierOptions.length === 0) tierOptions = options;

		if (tierOptions.length > 0) {
			const p = getNumericPrice(tierOptions[0]);
			if (p > 0) return p;
		}

		if (serviceName === 'Catering') {
			return 250 * (guestCount || 0);
		}

		const s = essentialServices.find((es) => es.name === serviceName);
		if (s) {
			let tc = selectedBudgetTier ? selectedBudgetTier.replace(/[-\s]/g, '').toLowerCase() : '';
			if (s.pricing && s.pricing[tc]) return s.pricing[tc];
			return s.price;
		}
		return 0;
	}

	let totalPrice = $derived(
		showResults 
		? totalCost 
		: addedServices.reduce((sum, serviceName) => {
			return sum + getEstimatedTierCost(serviceName);
		}, 0)
	);

	let suggestedVendors = $derived.by(() => {
		if (selectedBudgetTier === 'intimate') {
			return [
				{
					name: 'EventBright',
					category: 'Exclusive Partner',
					details:
						'For Intimate Weddings, EventBright exclusively handles all aspects of your event to ensure a flawless, unified experience.'
				}
			];
		}

		const suggestions = [];
		for (const service of addedServices) {
			const matchingVendor = vendorsData.find(v => {
				const cat = v.Category || '';
				const servs = v.Services || '';
				return cat.includes(service) || servs.includes(service);
			});

			if (matchingVendor) {
				suggestions.push({
					name: matchingVendor['Vendor Name'],
					category: service,
					details: `Top-rated preliminary match for ${service}. Our AI will finalize the best choice matching your exact requirements.`
				});
			} else {
				suggestions.push({
					name: 'EventBright Verified Partner',
					category: service,
					details: `A curated premium vendor specializing in ${service} will be selected for you during final optimization.`
				});
			}
		}

		if (suggestions.length === 0) {
			return [
				{
					name: 'Premium Vendor Network',
					category: 'General Services',
					details: 'Please select services above to see tailored preliminary vendor suggestions.'
				}
			];
		}

		return suggestions;
	});

	let expandedVendor = $state('');

	function handleGenerate() {
		isGenerating = true;
		showResults = false;

		let validVendors = vendorsData.filter((v) => {
			const matchCity =
				selectedCity === '' ||
				(v.Location && v.Location.toLowerCase().includes(selectedCity.toLowerCase())) ||
				v.Location === 'Anywhere In India';

			let matchBudget = true;
			if (selectedBudgetTier) {
				let tierStr = selectedBudgetTier.replace(/[-\s]/g, '').toLowerCase();

				if (tierStr !== 'intimate') {
					let vendorTiers = (v['Budget Tier'] || '')
						.split(',')
						.map((t: string) => t.replace(/[-\s]/g, '').toLowerCase());
					matchBudget = vendorTiers.includes(tierStr);
				}
			}

			let matchTradition = true;
			if (selectedTradition && selectedTradition !== 'Any Tradition') {
				let vendorTrad = ((v as any).tradition || '').toLowerCase();
				matchTradition = vendorTrad.includes(selectedTradition.toLowerCase());
			}

			let matchDiet = true;
			if (selectedDiet && selectedDiet !== 'Any') {
				let vendorDiet = ((v as any).diet || '').toLowerCase();
				matchDiet = vendorDiet.includes(selectedDiet.toLowerCase());
			}

			return matchCity && matchBudget && matchTradition && matchDiet;
		});

		const shuffle = (array: any[]) => {
			let currentIndex = array.length,
				randomIndex;
			while (currentIndex > 0) {
				randomIndex = Math.floor(Math.random() * currentIndex);
				currentIndex--;
				[array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
			}
			return array;
		};

		// Apply Fisher-Yates shuffle to randomize the selected vendors of the same price/tier
		validVendors = shuffle(validVendors);

		// Group vendors by category for processing
		const categoryMap: Record<string, any[]> = {};
		validVendors.forEach((v) => {
			if (!categoryMap[v.Category]) categoryMap[v.Category] = [];
			categoryMap[v.Category].push(v);
		});

		// Select one representative per category for the detailed breakdown
		const targetCategories = addedServices.length > 0 ? [...addedServices] : ['Photography', 'Catering', 'Event Decoration', 'Makeup'];

		const selectedArr: any[] = [];
		selectedVendors = {};
		targetCategories.forEach((cat) => {
			let options = categoryMap[cat] || [];

			if (options.length === 0) {
				options = vendorsData.filter(
					(v) =>
						v.Category === cat &&
						(selectedCity === '' ||
							(v.Location || '').toLowerCase().includes(selectedCity.toLowerCase()))
				);
			}
			if (options.length === 0) {
				options = vendorsData.filter((v) => v.Category === cat);
			}

			if (options.length > 0) {
				options = shuffle([...options]);

				const tierClean = selectedBudgetTier
					? selectedBudgetTier.replace('-', '').toLowerCase()
					: '';
				if (tierClean === 'premium' || tierClean === 'luxury' || tierClean === 'semipremium') {
					options.sort((a, b) => {
						const pA = getNumericPrice(a);
						const pB = getNumericPrice(b);
						return pB - pA;
					});
				}
				let v = options[0];
				const vCopy = { ...v, revealed: false, contacting: false };
				selectedArr.push(vCopy);
				selectedVendors[vCopy.Category] = vCopy;

				if (!validVendors.find((val) => val['Vendor Name'] === v['Vendor Name'])) {
					validVendors.push(v);
				}
			}
		});

		recommendedVendors = selectedArr;

		showConsultationForm = false;
		consultationSubmitted = false;
		leadDetails = { name: '', phone: '', email: '', address: '', requirements: '' };

		matchedVendors = shuffle(validVendors).map((v) => ({
			...v,
			revealed: false,
			contacting: false
		}));

		activeFilter = 'Recommended';

		setTimeout(async () => {
			isGenerating = false;
			showResults = true;
			await tick();
			document
				.getElementById('package-ready-header')
				?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}, 3000);
	}

	function changeVendor(currentVendor: any) {
		const cat = currentVendor.Category;
		let options = matchedVendors.filter(
			(v) => v.Category === cat && v['Vendor Name'] !== currentVendor['Vendor Name']
		);
		if (options.length === 0) {
			toast.show(`No other vendors available for ${cat} in your budget tier.`, 'error');
			return;
		}

		// Shuffle and pick a new vendor
		let currentIndex = options.length,
			randomIndex;
		while (currentIndex > 0) {
			randomIndex = Math.floor(Math.random() * currentIndex);
			currentIndex--;
			[options[currentIndex], options[randomIndex]] = [options[randomIndex], options[currentIndex]];
		}
		const newVendor = options[0];

		// Update recommended array so UI swaps the card
		recommendedVendors = recommendedVendors.map((v) => (v.Category === cat ? newVendor : v));

		// Update live selection
		selectedVendors[cat] = newVendor;
	}

	onMount(async () => {
		try {
			if (DATABASE_ID !== ('YOUR_DATABASE_ID' as string)) {
				let allDocs: any[] = [];
				let offset = 0;
				let hasMore = true;
				while (hasMore) {
					const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
						Query.limit(100),
						Query.offset(offset)
					]);
					allDocs.push(...response.documents);
					if (response.documents.length < 100) hasMore = false;
					else offset += 100;
				}
				if (allDocs.length > 0) {
					vendorsData = allDocs.map((doc) => ({
						...doc,
						'Vendor Name': doc.name,
						Category: doc.category,
						Location: doc.location,
						'Budget Tier': doc.budgetTier,
						Price: doc.price,
						Services: doc.services,
						Description: doc.description,
						tradition: doc.tradition,
						diet: doc.diet,
						guestCapacity: doc.guestCapacity,
						discount: doc.discount,
						eventsDone: doc.eventsDone,
						starRating: doc.starRating,
						startingPrice: doc.startingPrice
					}));
				}
			}

			const res = await databases.listDocuments(DATABASE_ID, 'EssentialServices', [
				Query.limit(100)
			]);
			if (res.documents.length > 0) {
				essentialServices = res.documents
					.map((d) => {
						let parsed: any = {};
						let bpRaw = d.basePackage || '';
						let isJson = bpRaw.startsWith('{');
						if (isJson) {
							try { parsed = JSON.parse(bpRaw); } catch(e){}
						}
						return {
							name: d.name,
							basePackage: isJson ? (parsed.tiers || []) : (bpRaw ? bpRaw.split(',').map((s: string) => s.trim()) : []),
							pricing: isJson ? (parsed.pricing || {}) : {},
							price: d.price || 0
						};
					})
					.sort((a, b) => a.name.localeCompare(b.name));
			}

			const settingsDoc = await databases.getDocument(DATABASE_ID, 'Settings', 'main_settings');
			if (settingsDoc && settingsDoc.budgetRange) {
				let parsed = JSON.parse(settingsDoc.budgetRange);
				if (typeof parsed.budget !== 'string') {
					settingsBudgetRanges = parsed;
				}
			}
		} catch (e) {
			console.error('Appwrite fetch failed, using local JSON fallback.', e);
		}

		if (typeof window !== 'undefined') {
			gsap.registerPlugin(ScrollTrigger);

			gsap.fromTo(
				formCard,
				{ y: 50, opacity: 0 },
				{
					y: 0,
					opacity: 1,
					duration: 1,
					ease: 'power3.out',
					scrollTrigger: {
						trigger: '.hero-section',
						start: 'top 75%'
					}
				}
			);
		}
	});
</script>

<div class="page-container">
	<div class="hero-wrapper">
		<section class="hero-section">
			<div class="hero-content">
				<span class="eyebrow">PRECISION PLANNING</span>
				<h1>AI Powered<br />Budget<br />Matching</h1>
				<p>
					Our neural intelligence engine cross-references millions of luxury data points to curate a
					celebration that balances opulence with strategic investment.
				</p>
			</div>

			<div class="form-card" bind:this={formCard}>
				<div class="form-row">
					<div class="input-group">
						<label>BUDGET OPTIONS</label>
						<select bind:value={selectedBudgetTier}>
							<option value="">Select Option</option>
							<option value="budget"
								>Budget ({formatRange(
									settingsBudgetRanges.budget.min,
									settingsBudgetRanges.budget.max
								)})</option
							>
							<option value="standard"
								>Standard ({formatRange(
									settingsBudgetRanges.standard.min,
									settingsBudgetRanges.standard.max
								)})</option
							>
							<option value="semi-premium"
								>Semi Premium ({formatRange(
									settingsBudgetRanges.semiPremium.min,
									settingsBudgetRanges.semiPremium.max
								)})</option
							>
							<option value="premium"
								>Premium ({formatRange(
									settingsBudgetRanges.premium.min,
									settingsBudgetRanges.premium.max
								)})</option
							>
							<option value="luxury"
								>Luxury ({formatRange(
									settingsBudgetRanges.luxury.min,
									settingsBudgetRanges.luxury.max
								)})</option
							>
							<option value="intimate">Intimate Wedding</option>
						</select>
					</div>
					<div class="input-group">
						<label>CITY</label>
						<select bind:value={selectedCity}>
							<option value="">All Cities</option>
							{#each uniqueCities as city}
								<option value={city}>{city}</option>
							{/each}
						</select>
					</div>
				</div>

				<div class="form-row">
					<div class="input-group">
						<label>CULTURAL PREFERENCE</label>
						<select bind:value={selectedTradition}>
							<option value="">Any Tradition</option>
							<option value="hindu">Hindu</option>
							<option value="islamic">Islamic</option>
							<option value="sikh">Sikh</option>
							<option value="christian">Christian</option>
							<option value="jain">Jain</option>
							<option value="intercultural">Intercultural / Fusion</option>
						</select>
					</div>
					<div class="input-group">
						<label>DIETARY PREFERENCE</label>
						<select bind:value={selectedDiet}>
							<option value="">Select Option</option>
							<option value="veg">Vegetarian</option>
							<option value="non-veg">Non-Vegetarian</option>
							<option value="both">Veg & Non-Veg</option>
						</select>
					</div>
					<div class="input-group">
						<label>GUEST COUNT</label>
						<input
							type="number"
							bind:value={guestCount}
							style="color: var(--text-primary); background: rgba(255,255,255,0.05); color-scheme: dark; border: 1px solid var(--card-border); border-radius: 4px; padding: 1rem; width: 100%;"
						/>
					</div>
					<div class="input-group">
						<label>EVENT DATE</label>
						<input
							type="date"
							bind:value={selectedDate}
							style="color: var(--text-primary); background: rgba(255,255,255,0.05); color-scheme: dark;"
						/>
					</div>
				</div>

				<div class="input-group">
					<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
						<label style="margin-bottom: 0;">ESSENTIAL SERVICES</label>
						{#if selectedBudgetTier && selectedBudgetMax > 0 && selectedBudgetTier !== 'luxury'}
							<span style="font-size: 0.8rem; color: var(--accent-gold); font-weight: bold;">
								Remaining: ₹{(selectedBudgetMax - totalPrice).toLocaleString('en-IN')}
							</span>
						{/if}
					</div>
					<div class="tags-container">
						{#each essentialServices as service}
							<button
								class="service-tag {addedServices.includes(service.name) ? 'active-gold' : ''}"
								onclick={() => toggleService(service.name)}
							>
								{service.name}
							</button>
						{/each}
					</div>
					{#if serviceStatusMessage}
						<p class="service-status">{serviceStatusMessage}</p>
					{/if}
				</div>

				<div class="input-group" style="margin-top: 1.5rem;">
					<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
						<label style="margin-bottom: 0;">OTHER SERVICES</label>
					</div>
					<div class="tags-container">
						{#each otherServicesList as service}
							<button
								class="service-tag {addedOtherServices.includes(service) ? 'active-gold' : ''}"
								onclick={() => toggleOtherService(service)}
							>
								{service}
							</button>
						{/each}
					</div>
				</div>

				{#if selectedBudgetTier}
					<div class="suggested-vendors-section">
						<label class="section-label" style="margin-top: 2rem;"
							>PRELIMINARY VENDOR SUGGESTIONS</label
						>
						<p class="preliminary-note">
							Please note that these vendor recommendations are only preliminary suggestions. The
							final and fully optimized vendor selection will be displayed after the AI Optimization
							process is completed.
						</p>
						<div class="vendors-accordion">
							{#each suggestedVendors as vendor}
								<div class="accordion-item">
									<button
										class="accordion-header"
										onclick={() =>
											(expandedVendor = expandedVendor === vendor.name ? '' : vendor.name)}
									>
										{vendor.category}: {vendor.name}
										<span class="icon">{expandedVendor === vendor.name ? '−' : '+'}</span>
									</button>
									{#if expandedVendor === vendor.name}
										<div class="accordion-content">
											<p>{vendor.details}</p>
										</div>
									{/if}
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<button
					class="btn-primary full-width generate-btn"
					onclick={handleGenerate}
					style="margin-top: 2rem;"
				>
					<Sparkles size={16} style="display:inline;vertical-align:middle;margin-right:6px;" /> See What AI Can Do
				</button>
			</div>
		</section>
	</div>

	{#if isGenerating}
		<div class="ai-loader-overlay" id="loader-section">
			<div class="simple-loader-modal">
				<div class="loader-logo-container">
					<img src="/loader.png" alt="Loading..." class="loader-logo" />
				</div>
				<div class="progress-bar">
					<div class="progress-fill"></div>
				</div>
				<p class="simple-loader-text">Analyzing your requirements...</p>
			</div>
		</div>
	{/if}

	{#if showResults}
		{#snippet vendorCard(vendor: any)}
			{@const isSelected =
				selectedVendors[vendor.Category]?.['Vendor Name'] === vendor['Vendor Name']}
			{@const vendorPrice = resolvePrice(vendor.Price, selectedBudgetTier) || ''}
			<div class="vendor-result-card white-gold-theme {isSelected ? 'selected-card' : ''}">
				<div class="vrc-top-bar">
					<div class="vrc-category">
						<span class="vrc-icon">
							{#if vendor.Category === 'Catering'}<UtensilsCrossed size={16} />
							{:else if vendor.Category === 'Stage Decoration' || vendor.Category === 'Event Decoration' || vendor.Category === 'Decors'}<Sparkles size={16} />
							{:else if vendor.Category === 'Photography & Videography' || vendor.Category === 'Photography'}<Camera size={16} />
							{:else if vendor.Category === 'Music / Band' || vendor.Category === 'Fusion' || vendor.Category === 'DJs'}<Music2 size={16} />
							{:else if vendor.Category === 'Makeup'}<Scissors size={16} />
							{:else if vendor.Category === 'Car Rental' || vendor.Category === 'Car & Bus Rental'}<Car size={16} />
							{:else}<Building2 size={16} />{/if}
						</span>
						<span class="vrc-cat-name">{vendor.Category.toUpperCase()}</span>
					</div>
					{#if isSelected}
						<div class="vrc-budget-matched selected-badge">✓ Selected</div>
					{:else}
						<div class="vrc-budget-matched">✓ Budget matched</div>
					{/if}
					{#if vendor.discount && vendor.discount > 0}
						<div
							class="vrc-discount"
							style="background:#e74c3c; color:white; padding: 2px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold; margin-left: auto;"
						>
							{vendor.discount}% OFF
						</div>
					{/if}
				</div>

				<div class="vrc-main-info">
					<div class="vrc-details">
						<h3>{vendor['Vendor Name']}</h3>
						<p class="vrc-subtitle">
							{formatLocationDisplay(vendor.Location, selectedCity)}
						</p>
						<div class="vrc-rating">
							<span class="vrc-stars" style="color: var(--accent-gold); letter-spacing: 2px;"
								>★★★★★</span
							>
							<span class="vrc-events">{vendor.eventsDone || 25}+ events done</span>
						</div>
					</div>
				</div>

				<div class="vrc-tags">
					{#if vendor.Category === 'Photography' || vendor.Category === 'Photography & Videography'}
						{#each getPhotographyFeatures(vendor) as feature}
							<span
								class="vrc-tag photography-tag"
								style="border-color: var(--accent-gold); color: var(--accent-gold);">{feature}</span
							>
						{/each}
					{:else if vendor.Services}
						{#each vendor.Services.split(',').slice(0, 4) as service}
							<span class="vrc-tag">{service.trim()}</span>
						{/each}
					{:else}
						<span class="vrc-tag">Premium</span>
						<span class="vrc-tag">Verified</span>
					{/if}
				</div>

				<div
					class="vrc-price-display"
					style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--card-border);"
				>
					<div
						style="font-size: 0.8rem; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;"
					>
						Starting Price
					</div>
					<div style="font-size: 1.2rem; color: var(--accent-gold); font-weight: bold;">
						{#if vendorPrice}
							{vendorPrice}
						{:else}
							Price on Request
						{/if}
					</div>

					{#if vendor.Category === 'Catering' && vendorPrice.includes('/plate') && guestCount > 0}
						{@const platePrice = parseInt(vendorPrice.replace(/\D/g, ''))}
						<div style="margin-top: 0.5rem; font-size: 0.9rem; color: var(--text-secondary);">
							<span style="opacity: 0.7;">Est. for {guestCount} guests:</span>
							<strong style="color: var(--text-primary); font-weight: bold;"
								>₹{(platePrice * guestCount).toLocaleString('en-IN')}</strong
							>
						</div>
					{/if}
				</div>

				<div
					class="vrc-booking-actions"
					style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.5rem;"
				>
					{#if isSelected}
						{#if activeFilter === 'Recommended'}
							<button
								class="vrc-btn-dark full-width"
								style="cursor: pointer; background: transparent; border: 1px solid var(--card-border); color: var(--text-primary); font-weight: 500;"
								onclick={() => changeVendor(vendor)}><RefreshCw size={14} style="display:inline;vertical-align:middle;margin-right:4px;" /> Change Vendor</button
							>
						{/if}
						<button class="vrc-btn-gold full-width" style="cursor: default; opacity: 0.9;" disabled
							>✓ Current Selection</button
						>
					{:else}
						<button
							class="vrc-btn-dark full-width"
							style="cursor: pointer;"
							onclick={() => selectVendor(vendor)}>Select this Vendor</button
						>
					{/if}
				</div>
			</div>
		{/snippet}

		<section id="results-section" class="results-section">
			<!-- Your Package is Ready Header -->
			<div id="package-ready-header" class="ready-header" style="text-align: center; margin-bottom: 2.5rem;">
				<span
					class="sparkle-icon"
					style="font-size: 2.2rem; color: var(--accent-gold); display: flex; justify-content: center; margin-bottom: 0.5rem; filter: drop-shadow(0 0 10px var(--accent-glow));"
					><Wand2 size={36} /></span
				>
				<h2
					style="font-family: var(--font-serif); font-size: 2.5rem; color: var(--accent-gold); margin-bottom: 0.5rem; font-weight: normal;"
				>
					Your package is ready
				</h2>
				<p style="color: var(--text-secondary); font-size: 1rem; margin-bottom: 1.75rem;">
					AI matched the best vendors within your budget
				</p>

				<!-- Summary tags -->
				<div
					class="ready-tags"
					style="display: flex; justify-content: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.75rem;"
				>
					<span
						class="ready-tag"
						style="background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; color: var(--accent-gold); display: inline-flex; align-items: center; gap: 0.4rem; font-weight: bold; letter-spacing: 0.5px;"
						><Gem size={14} style="display:inline;vertical-align:middle;" /> {getTierLabel(selectedBudgetTier)}</span
					>
					{#if guestCount}
						<span
							class="ready-tag"
							style="background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; color: var(--accent-gold); display: inline-flex; align-items: center; gap: 0.4rem; font-weight: bold; letter-spacing: 0.5px;"
							><Users size={14} style="display:inline;vertical-align:middle;" /> {guestCount} guests</span
						>
					{/if}
					{#if selectedCity}
						<span
							class="ready-tag"
							style="background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; color: var(--accent-gold); display: inline-flex; align-items: center; gap: 0.4rem; font-weight: bold; letter-spacing: 0.5px;"
							><MapPin size={14} style="display:inline;vertical-align:middle;" /> {selectedCity}</span
						>
					{/if}
				</div>
				{#if selectedDate}
					<div style="display: flex; justify-content: center; margin-bottom: 2rem;">
						<span
							class="ready-tag"
							style="background: rgba(255,255,255,0.04); border: 1px solid var(--card-border); padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; color: var(--accent-gold); display: inline-flex; align-items: center; gap: 0.4rem; font-weight: bold; letter-spacing: 0.5px;"
							><CalendarDays size={14} style="display:inline;vertical-align:middle;" /> {formatDate(selectedDate)}</span
						>
					</div>
				{/if}
			</div>

			<!-- Budget Used Card -->
			<div
				class="budget-progress-container"
				style="max-width: 650px; margin: 0 auto 3rem; background: var(--card-bg); border: 1px solid var(--card-border); border-radius: 12px; padding: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.05);"
			>
				<div
					style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem;"
				>
					<span
						style="font-size: 0.85rem; letter-spacing: 1.5px; text-transform: uppercase; color: var(--text-secondary); font-weight: bold;"
						>Budget Used</span
					>
					{#if selectedBudgetMax > totalCost}
						<span
							style="font-size: 0.95rem; color: #10b981; font-weight: bold; display: flex; align-items: center; gap: 0.35rem;"
						>
							✓ Saving ₹{(selectedBudgetMax - totalCost).toLocaleString('en-IN')}
						</span>
					{/if}
				</div>

				<!-- Progress Bar -->
				<div
					class="progress-bar-track"
					style="width: 100%; height: 10px; background: rgba(255,255,255,0.08); border-radius: 5px; overflow: hidden; margin-bottom: 1.25rem;"
				>
					<div
						class="progress-bar-fill"
						style="width: {percent}%; height: 100%; background: linear-gradient(90deg, #10b981 0%, var(--accent-gold) 100%); border-radius: 5px; transition: width 0.5s ease-out;"
					></div>
				</div>

				<div
					style="display: flex; justify-content: space-between; align-items: center; font-size: 0.95rem;"
				>
					<span style="color: var(--text-primary); font-weight: bold;"
						>₹{totalCost.toLocaleString('en-IN')} used</span
					>
					<span style="color: var(--text-secondary);"
						>of {#if selectedBudgetTier === 'luxury'}₹{selectedBudgetMax.toLocaleString(
								'en-IN'
							)}+{:else}₹{selectedBudgetMax.toLocaleString('en-IN')}{/if}</span
					>
				</div>
			</div>

			<div class="section-header-center" style="margin-top: 1rem;">
				<span class="eyebrow">AI OPTIMIZATION COMPLETE</span>
				<h2>Curated Vendor Matches</h2>
				<div class="accent-line"></div>

				<div
					class="filter-tabs"
					style="display: flex; justify-content: center; gap: 1rem; margin-top: 1.5rem; flex-wrap: wrap;"
				>
					<button
						class="vrc-tag {activeFilter === 'Recommended' ? 'active-gold' : ''}"
						style="cursor:pointer;"
						onclick={() => (activeFilter = 'Recommended')}>Recommended Package</button
					>
					<button
						class="vrc-tag {activeFilter === 'All' ? 'active-gold' : ''}"
						style="cursor:pointer;"
						onclick={() => (activeFilter = 'All')}>Show All</button
					>
					{#each addedServices as service}
					<button
						class="vrc-tag {activeFilter === service ? 'active-gold' : ''}"
						style="cursor:pointer;"
						onclick={() => (activeFilter = service)}>{service}</button
					>
					{/each}
				</div>
			</div>

			{#if activeFilter === 'Recommended'}
				<div class="vendor-grid" style="margin-bottom: 2rem;">
					{#each recommendedVendors as vendor}
						{@render vendorCard(vendor)}
					{/each}
				</div>
			{:else}
				<div class="vendor-grid">
					{#each matchedVendors.filter((v) => activeFilter === 'All' || v.Category === activeFilter) as vendor}
						{@render vendorCard(vendor)}
					{/each}
				</div>
			{/if}

			<div class="cost-breakdown-container">
				<div class="cost-breakdown-card">
					<div class="cbd-header">
						<h3>Estimated Wedding Cost</h3>
						<p>Starting baseline calculated from your currently selected vendors</p>
					</div>

					<div class="cbd-body">
						{#if addedServices.includes('Catering')}
						<div class="cbd-row">
							<span class="cbd-label"><UtensilsCrossed size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Catering <small>(Est. {guestCount} guests)</small></span>
							<span class="cbd-value">₹{cateringCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Photography')}
						<div class="cbd-row">
							<span class="cbd-label"><Camera size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Photography</span>
							<span class="cbd-value">₹{photographyCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Event Decoration')}
						<div class="cbd-row">
							<span class="cbd-label"><Sparkles size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Event Management &amp; Decoration</span>
							<span class="cbd-value">₹{decorationCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Makeup')}
						<div class="cbd-row">
							<span class="cbd-label"><Scissors size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Bridal &amp; Party Makeup</span>
							<span class="cbd-value">₹{makeupCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Car Rental')}
						<div class="cbd-row">
							<span class="cbd-label"><Car size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Car Rental</span>
							<span class="cbd-value">₹{carRentalCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Fusion & DJs')}
						<div class="cbd-row">
							<span class="cbd-label"><Music2 size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Fusion &amp; DJs</span>
							<span class="cbd-value">₹{fusionCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Event Coordinator')}
						<div class="cbd-row">
							<span class="cbd-label"><CalendarDays size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Event Coordinator</span>
							<span class="cbd-value">₹{coordinatorCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
						{#if addedServices.includes('Anchor')}
						<div class="cbd-row">
							<span class="cbd-label"><Mic size={15} style="display:inline;vertical-align:middle;margin-right:6px;" />Anchor</span>
							<span class="cbd-value">₹{anchorCost.toLocaleString('en-IN')}</span>
						</div>
						{/if}
					</div>

					<div class="cbd-footer">
						<div style="display: flex; flex-direction: column;">
							<span class="cbd-total-label">Total Estimated Starting Budget</span>
							<span style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.3rem; font-weight: normal; letter-spacing: 0; text-transform: none;">*Estimated Starting Budget (Excluding Discounts)</span>
						</div>
						<span class="cbd-total-value">₹{totalCost.toLocaleString('en-IN')}</span>
					</div>
				</div>
			</div>

			<div style="text-align: center; margin-top: 3rem; margin-bottom: 2rem;">
				<button
					onclick={goToConsultation}
					class="btn-primary"
					style="padding: 1rem 3rem; font-size: 1.1rem; cursor: pointer;"
					>Continue with Selected Vendors</button
				>
			</div>
		</section>
	{/if}

	{#if showConsultationForm}
		<section id="consultation-section" class="consultation-section">
			<div class="section-header-center">
				<span class="eyebrow">FINAL STEP</span>
				<h2>Event Consultation Request</h2>
				<div class="accent-line"></div>
				<p class="results-summary">Provide your details to finalize your custom package request.</p>
			</div>

			<div class="consultation-form-card">
				{#if consultationSubmitted}
					<div class="success-message">
						<span class="success-icon"><CheckCircle2 size={36} /></span>
						<h3>Consultation Requested Successfully!</h3>
						<p>
							Our concierge team will review your selected vendors and contact you shortly to
							finalize the planning details.
						</p>
						<div class="contact-box">
							<p class="contact-label">FOR IMMEDIATE INQUIRIES</p>
							<a href="tel:+919876543210" class="contact-number">+91 98765 43210</a>
						</div>
					</div>
				{:else}
					<form
						onsubmit={(e) => {
							e.preventDefault();
							submitConsultation(e);
						}}
					>
						<div class="form-grid">
							<div class="input-group">
								<label>FULL NAME</label>
								<input
									type="text"
									bind:value={leadDetails.name}
									placeholder="Enter your full name"
									required
								/>
							</div>
							<div class="input-group">
								<label>CONTACT NUMBER</label>
								<input
									type="tel"
									bind:value={leadDetails.phone}
									placeholder="Enter your phone number"
									required
								/>
							</div>
						</div>

						<div class="form-grid">
							<div class="input-group">
								<label>EMAIL ADDRESS</label>
								<input
									type="email"
									bind:value={leadDetails.email}
									placeholder="Enter your email address"
									required
								/>
							</div>
							<div class="input-group">
								<label>YOUR LOCATION</label>
								<input
									type="text"
									bind:value={leadDetails.address}
									placeholder="City, Venue, or Area"
									required
								/>
							</div>
						</div>

						<div class="input-group">
							<label>SPECIFIC EVENT REQUIREMENTS</label>
							<textarea
								bind:value={leadDetails.requirements}
								rows="4"
								placeholder="Any specific themes, dietary requirements, or special setups..."
							></textarea>
						</div>

						<div class="selected-summary-box">
							<h4>SELECTED VENDORS:</h4>
							<ul>
								{#each Object.entries(selectedVendors) as [category, vendor]}
									{#if vendor}
										<li>
											<strong>{category}:</strong>
											{vendor['Vendor Name']} ({formatLocationDisplay(vendor.Location, selectedCity)})
										</li>
									{/if}
								{/each}
							</ul>
						</div>

						<button type="submit" class="btn-primary full-width submit-consultation-btn"
							>SUBMIT CONSULTATION REQUEST</button
						>
					</form>
				{/if}
			</div>
		</section>
	{/if}

	<div id="intimate">
		<Intimate />
	</div>

	<ImageMarquee />
</div>

<style>
	/* Simple Loader Overlay */
	.simple-loader-overlay {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.4);
		backdrop-filter: blur(4px);
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.ai-loader-overlay {
		position: fixed;
		inset: 0;
		z-index: 9999;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		display: flex;
		justify-content: center;
		align-items: center;
		animation: overlay-fade-in 0.25s ease;
	}
	@keyframes overlay-fade-in {
		from { opacity: 0; }
		to   { opacity: 1; }
	}
	.simple-loader-modal {
		background: #ffffff;
		width: 90%;
		max-width: 400px;
		border-radius: 16px;
		padding: 3rem 2rem;
		box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
		text-align: center;
		animation: modal-pop-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
	}
	@keyframes modal-pop-in {
		from { transform: scale(0.82); opacity: 0; }
		to   { transform: scale(1);    opacity: 1; }

	}
	.loader-logo-container {
		display: flex;
		justify-content: center;
		margin-bottom: 1.5rem;
	}
	.loader-logo {
		width: 70px;
		height: auto;
		animation: loader-spin 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
	}
	@keyframes loader-spin {
		0% {
			transform: rotate(0deg) scale(0.9);
			opacity: 0.7;
		}
		50% {
			transform: rotate(180deg) scale(1.1);
			opacity: 1;
		}
		100% {
			transform: rotate(360deg) scale(0.9);
			opacity: 0.7;
		}
	}
	.progress-bar {
		width: 80%;
		height: 3px;
		background-color: #f0f0f0;
		border-radius: 2px;
		overflow: hidden;
		margin: 0 auto 1.5rem auto;
	}
	.progress-fill {
		height: 100%;
		background-color: var(--accent-gold);
		width: 0%;
		animation: fill-bar 3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
	}
	@keyframes fill-bar {
		0% {
			width: 0%;
		}
		100% {
			width: 100%;
		}
	}
	.simple-loader-text {
		color: #666666;
		font-size: 0.95rem;
		letter-spacing: 0.5px;
		font-family: var(--font-sans);
		margin: 0;
	}

	/* Typography */
	.eyebrow {
		font-size: 0.75rem;
		letter-spacing: 3px;
		text-transform: uppercase;
		color: var(--accent-gold);
		margin-bottom: 1.5rem;
		display: block;
	}
	.card-label {
		font-size: 0.7rem;
		letter-spacing: 2px;
		text-transform: uppercase;
		color: var(--text-secondary);
		display: block;
		margin-bottom: 1rem;
	}
	.card-label.center {
		text-align: center;
	}

	/* Layout Sections */
	section {
		padding: 6rem 4rem;
		max-width: 1400px;
		margin: 0 auto;
	}

	/* Hero / Form */
	.hero-wrapper {
		background-image:
			linear-gradient(
				to right,
				rgba(0, 0, 0, 0.85) 0%,
				rgba(0, 0, 0, 0.4) 50%,
				rgba(0, 0, 0, 0) 100%
			),
			url('/hero-bg.png');
		background-size: cover;
		background-position: center;
		position: relative;
		border-bottom: 1px solid var(--card-border, #eaeaea);
	}
	.hero-section {
		display: flex;
		gap: 4rem;
		align-items: center;
		min-height: 85vh;
	}
	.hero-content {
		flex: 1;
	}
	.hero-content h1 {
		font-size: 4.5rem;
		margin-bottom: 1.5rem;
		line-height: 1.1;
		color: white;
	}
	.hero-content p {
		color: rgba(255, 255, 255, 0.85);
		font-size: 1.1rem;
		max-width: 450px;
	}
	.form-card {
		flex: 1.2;
		background-color: var(--card-bg, #ffffff);
		border: 1px solid var(--card-border, #eaeaea);
		padding: 3rem;
		border-radius: 4px;
		box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
	}
	.form-row {
		display: flex;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
	}
	.input-group {
		flex: 1;
		margin-bottom: 1.5rem;
	}
	.input-group label {
		font-size: 0.7rem;
		letter-spacing: 1px;
		text-transform: uppercase;
		color: var(--text-secondary);
		display: block;
		margin-bottom: 0.5rem;
	}
	.input-group input,
	.input-group select {
		width: 100%;
		background-color: transparent;
		border: none;
		border-bottom: 1.5px solid #b0aea8;
		padding: 0.75rem 0.5rem;
		color: var(--text-primary, #333333);
		font-family: var(--font-sans);
		font-size: 0.95rem;
		outline: none;
		transition: border-bottom-color 0.3s ease;
	}
	.input-group input::placeholder {
		color: #9a9890;
	}
	.input-group input:focus,
	.input-group select:focus {
		border-bottom-color: var(--accent-gold, #d4af37);
	}
	.input-group select {
		appearance: none;
		-webkit-appearance: none;
		-moz-appearance: none;
		cursor: pointer;
		background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d4af37' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
		background-repeat: no-repeat;
		background-position: right 0.5rem center;
		background-size: 1.1rem;
		padding-right: 2rem;
	}
	.input-group select option {
		background-color: #ffffff;
		color: #333333;
	}
	.tags-container {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.service-tag {
		background: transparent;
		border: 1px solid var(--card-border);
		color: var(--text-secondary);
		padding: 0.5rem 1rem;
		border-radius: 20px;
		font-size: 0.8rem;
		cursor: pointer;
		transition: all 0.3s ease;
	}
	.service-tag:hover {
		border-color: var(--text-primary);
		color: var(--text-primary);
	}
	.service-tag.active {
		border-color: var(--accent-gold);
		color: var(--accent-gold);
	}
	.generate-btn {
		margin-top: 1rem;
		padding: 1rem;
		letter-spacing: 1px;
	}
	.ai-action-btn {
		background: rgba(255, 255, 255, 0.02);
		border: 1px solid rgba(212, 175, 55, 0.15);
		border-radius: 6px;
		color: var(--text-secondary);
		padding: 0.75rem 1rem;
		text-align: left;
		font-family: var(--font-sans);
		font-size: 0.85rem;
		cursor: pointer;
		transition: all 0.3s ease;
		display: flex;
		align-items: center;
		width: 100%;
	}
	.ai-action-btn:hover {
		background: rgba(212, 175, 55, 0.08);
		border-color: var(--accent-gold);
		color: #fff;
		transform: translateX(4px);
	}

	/* Portfolio */
	.gallery {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: repeat(2, 300px);
		gap: 1.5rem;
	}
	.gallery-item {
		background-color: var(--card-bg);
		border-radius: 4px;
		overflow: hidden;
		position: relative;
		border: 1px solid var(--card-border);
	}
	.gallery-item img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s ease;
	}
	.gallery-item:hover img {
		transform: scale(1.03);
	}
	.gallery-item.large {
		grid-row: span 2;
	}

	/* Vendors */
	.section-header-center {
		text-align: center;
		margin-bottom: 4rem;
	}
	.section-header-center h2 {
		font-size: 2.5rem;
	}
	.accent-line {
		width: 60px;
		height: 2px;
		background-color: var(--accent-gold);
		margin: 1rem auto 0;
	}
	.vendor-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.5rem;
	}
	.vendor-card {
		height: 250px;
		border-radius: 4px;
		overflow: hidden;
		position: relative;
	}
	.vendor-img {
		width: 100%;
		height: 100%;
		background-size: cover;
		background-position: center;
		position: relative;
	}
	.img-badge {
		position: absolute;
		top: 1rem;
		right: 1rem;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		border: 1px solid var(--accent-gold);
		color: var(--accent-gold);
		padding: 0.3rem 0.8rem;
		font-size: 0.65rem;
		letter-spacing: 1px;
		border-radius: 2px;
	}
	.img-badge.gold {
		background: var(--accent-gold);
		color: black;
	}

	/* Tier */
	.tier-card {
		background: linear-gradient(145deg, #ffffff 0%, #f3f4f6 100%);
		border: 1px solid var(--card-border);
		box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
		border-radius: 4px;
		padding: 4rem;
		display: flex;
		gap: 4rem;
		align-items: center;
	}
	.tier-info {
		flex: 1.5;
	}
	.tier-info h2 {
		font-size: 3rem;
		margin-bottom: 1rem;
	}
	.tier-info p {
		color: var(--text-secondary);
		font-size: 1.05rem;
		margin-bottom: 2rem;
		max-width: 500px;
	}
	.features-list {
		list-style: none;
		padding: 0;
	}
	.features-list li {
		position: relative;
		padding-left: 2rem;
		margin-bottom: 1rem;
		font-size: 0.95rem;
	}
	.features-list li::before {
		content: '✓';
		position: absolute;
		left: 0;
		color: var(--accent-gold);
		font-weight: bold;
		background: var(--accent-glow);
		width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		font-size: 0.7rem;
	}
	.tier-price {
		flex: 1;
		background-color: var(--bg-color);
		border: 1px solid var(--card-border);
		padding: 3rem;
		text-align: center;
		border-radius: 4px;
	}
	.price-range {
		font-family: var(--font-serif);
		font-size: 3.5rem;
		color: var(--accent-gold);
		line-height: 1.1;
		margin: 1.5rem 0;
	}
	.price-desc {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-bottom: 2rem;
	}

	.full-width {
		width: 100%;
	}

	@media (max-width: 1024px) {
		.hero-section {
			flex-direction: column;
			align-items: center;
			text-align: center;
			gap: 2.5rem;
		}
		.hero-content {
			width: 100%;
			max-width: 650px;
		}
		.hero-content h1 {
			font-size: 3.8rem;
		}
		.hero-content p {
			margin: 0 auto;
			font-size: 1.05rem;
		}
		.form-card {
			width: 100%;
			max-width: 650px;
		}

		.tier-card {
			flex-direction: column;
		}
		.vendor-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.gallery {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 768px) {
		.form-row {
			flex-direction: column;
			gap: 0;
		}
		.input-group {
			margin-bottom: 1rem;
		}
		section,
		.results-section {
			padding: 3rem 1.25rem !important;
		}
		.form-card,
		.tier-card,
		.vendor-result-card,
		.cost-breakdown-card,
		.consultation-form-card {
			padding: 2rem 1.25rem !important;
		}
		.hero-wrapper {
			background-image:
				linear-gradient(to bottom, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.7) 100%),
				url('/hero-bg-mobile.jpg');
			background-size: cover;
			background-position: center;
		}
		.hero-content h1 {
			font-size: 2.8rem;
			word-wrap: break-word;
			overflow-wrap: break-word;
		}
		.vendor-grid {
			grid-template-columns: 1fr;
		}
		.gallery {
			display: flex;
			flex-direction: row;
			overflow-x: auto;
			overflow-y: hidden;
			scroll-snap-type: x mandatory;
			gap: 1rem;
			padding-bottom: 1rem; /* For scrollbar */
			/* Hide scrollbar */
			-ms-overflow-style: none; /* IE and Edge */
			scrollbar-width: none; /* Firefox */
		}
		.gallery::-webkit-scrollbar {
			display: none;
		}
		.gallery-item {
			flex: 0 0 85vw;
			height: 350px;
			scroll-snap-align: center;
		}
		.gallery-item.large {
			grid-row: auto;
		}

		/* Cost breakdown mobile layout improvements */
		.cbd-header h3 {
			font-size: 1.25rem;
			letter-spacing: 2px;
		}
		.cbd-label {
			font-size: 0.95rem;
		}
		.cbd-label small {
			display: block;
			margin-left: 0;
			margin-top: 0.25rem;
		}
		.cbd-value {
			font-size: 1.1rem;
		}
		.cbd-total-label {
			font-size: 0.95rem;
			letter-spacing: 1px;
		}
		.cbd-total-value {
			font-size: 1.6rem;
		}
	}

	/* Vendor Results Styles */
	.results-section {
		padding: 6rem 4rem;
		max-width: 1400px;
		margin: 0 auto;
	}
	.vendor-result-card {
		background-color: var(--card-bg, #ffffff);
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 4px;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-height: 380px;
		height: auto;
		transition:
			transform 0.3s ease,
			box-shadow 0.3s ease;
	}
	.vendor-result-card:hover {
		transform: translateY(-5px);
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
	}
	.vendor-result-header {
		margin-bottom: 1.5rem;
	}
	.vendor-result-header h3 {
		font-size: 1.5rem;
		margin-bottom: 0.5rem;
		line-height: 1.2;
		color: var(--text-primary);
		word-wrap: break-word;
		overflow-wrap: break-word;
	}
	.vendor-location {
		color: var(--text-secondary, #666);
		font-size: 0.9rem;
		margin-bottom: 1.5rem;
	}
	.connect-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 1rem;
	}
	.connect-form input {
		background-color: transparent;
		border: 1px solid var(--card-border, #eaeaea);
		padding: 0.75rem 1rem;
		border-radius: 4px;
		font-family: var(--font-sans);
		font-size: 0.9rem;
		outline: none;
		color: var(--text-primary);
	}
	.connect-form input:focus {
		border-color: var(--accent-gold, #d4af37);
	}
	.revealed-details {
		background-color: rgba(212, 175, 55, 0.05);
		padding: 1.5rem;
		border-radius: 4px;
		border: 1px solid var(--card-border, #eaeaea);
	}
	.revealed-details p {
		margin-bottom: 0.5rem;
		font-size: 0.9rem;
		color: var(--text-primary);
	}
	.btn-outline {
		background: transparent;
		border: 1px solid var(--accent-gold, #d4af37);
		color: var(--accent-gold, #d4af37);
		padding: 0.75rem 1.5rem;
		cursor: pointer;
		text-align: center;
		display: inline-block;
		text-decoration: none;
		transition: all 0.3s ease;
		border-radius: 4px;
		font-family: var(--font-sans);
		letter-spacing: 1px;
		text-transform: uppercase;
		font-size: 0.9rem;
		font-weight: bold;
		letter-spacing: 1px;
	}
	.btn-outline:hover {
		background: var(--accent-gold, #d4af37);
		color: #000;
	}

	/* Cost Breakdown Styles */
	.cost-breakdown-container {
		display: flex;
		justify-content: center;
		margin: 4rem auto;
		padding: 0 5%;
	}
	.cost-breakdown-card {
		background: rgba(20, 20, 20, 0.85);
		backdrop-filter: blur(12px);
		border: 1px solid rgba(212, 175, 55, 0.3);
		border-radius: 12px;
		width: 100%;
		max-width: 650px;
		padding: 3rem;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
	}
	.cbd-header {
		text-align: center;
		margin-bottom: 2.5rem;
	}
	.cbd-header h3 {
		color: var(--accent-gold);
		font-size: 1.5rem;
		font-weight: 600;
		font-style: normal;
		letter-spacing: 3px;
		text-transform: uppercase;
		margin-bottom: 0.5rem;
	}
	.cbd-header p {
		color: #a0a0a0;
		font-size: 0.95rem;
		margin-bottom: 0;
	}
	.cbd-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.25rem 0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}
	.cbd-row:last-child {
		border-bottom: none;
	}
	.cbd-label {
		color: #e0e0e0;
		font-size: 1.1rem;
	}
	.cbd-label small {
		color: #888;
		font-size: 0.85rem;
		margin-left: 0.75rem;
		font-style: italic;
	}
	.cbd-value {
		color: #ffffff;
		font-size: 1.25rem;
		font-weight: 500;
	}
	.cbd-footer {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 2rem;
		padding-top: 2rem;
		border-top: 2px solid rgba(212, 175, 55, 0.5);
	}
	.cbd-total-label {
		color: var(--accent-gold);
		font-size: 1.1rem;
		font-weight: bold;
		text-transform: uppercase;
		letter-spacing: 2px;
	}
	.cbd-total-value {
		color: var(--accent-gold);
		font-size: 2.2rem;
		font-weight: bold;
	}

	.results-summary {
		color: var(--text-secondary);
		font-size: 1.1rem;
		margin-top: 1rem;
	}

	.white-gold-theme {
		background-color: #ffffff !important;
		border: 1px solid #e0e0e0 !important;
		border-radius: 8px !important;
		padding: 1.5rem !important;
		color: #333333;
		font-family: var(--font-sans, sans-serif);
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
	}
	.vrc-top-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid #f0f0f0;
		padding-bottom: 0.75rem;
	}
	.vrc-category {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--accent-gold, #d4af37);
		font-weight: 600;
		font-size: 0.85rem;
		letter-spacing: 1px;
	}
	.vrc-budget-matched {
		color: #2e7d32;
		font-size: 0.8rem;
		font-weight: 600;
	}
	.vrc-main-info {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}
	.vrc-details h3 {
		font-size: 1.25rem;
		color: #1a1a1a;
		margin: 0 0 0.25rem 0;
	}
	.vrc-subtitle {
		color: #666666;
		font-size: 0.85rem;
		margin: 0 0 0.5rem 0;
	}
	.vrc-rating {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.8rem;
		color: #666666;
	}
	.vrc-stars {
		color: var(--accent-gold, #d4af37);
		letter-spacing: 2px;
	}
	.vrc-price-box {
		background-color: #f8f9fa;
		border: 1px solid #e0e0e0;
		border-radius: 6px;
		padding: 0.75rem 1rem;
		text-align: right;
		min-width: 120px;
	}
	.vrc-strikethrough {
		display: block;
		color: #999999;
		text-decoration: line-through;
		font-size: 0.75rem;
		margin-bottom: 0.15rem;
	}
	.vrc-main-price {
		display: block;
		color: var(--accent-gold, #d4af37);
		font-size: 1.25rem;
		font-weight: 700;
		margin-bottom: 0.15rem;
	}
	.vrc-price-subtext {
		display: block;
		color: #666666;
		font-size: 0.7rem;
	}
	.vrc-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.vrc-tag {
		background-color: #f0f0f0;
		color: #333333;
		padding: 0.35rem 0.75rem;
		border-radius: 20px;
		font-size: 0.75rem;
		font-weight: 500;
	}
	.vrc-tag.active-gold {
		background-color: var(--accent-gold, #d4af37);
		color: #000000;
		font-weight: bold;
	}
	.vrc-vendor-actions {
		display: flex;
		gap: 1rem;
	}
	.vrc-btn-outline {
		flex: 1;
		background: transparent;
		border: 1px solid var(--accent-gold, #d4af37);
		color: var(--accent-gold, #d4af37);
		padding: 0.6rem;
		border-radius: 4px;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
	}
	.vrc-btn-outline:hover {
		background: var(--accent-gold, #d4af37);
		color: #000;
	}
	.vrc-btn-dark {
		flex: 1;
		background: #333333;
		border: 1px solid #333333;
		color: #ffffff;
		padding: 0.6rem;
		border-radius: 4px;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
	}
	.vrc-btn-dark:hover {
		background: #1a1a1a;
	}
	.vrc-booking-actions {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.vrc-btn-gold {
		background: var(--accent-gold, #d4af37);
		border: none;
		color: #000000;
		padding: 0.8rem;
		border-radius: 4px;
		font-size: 0.9rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.2s;
	}
	.vrc-btn-gold:hover {
		background: #b8962e;
	}
	.vrc-btn-green {
		background: #25d366;
		border: none;
		color: #ffffff;
		padding: 0.8rem;
		border-radius: 4px;
		font-size: 0.9rem;
		font-weight: 700;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}
	.vrc-btn-green:hover {
		background: #1da851;
	}

	/* Budget & Vendor UI Additions */
	.service-tag.active-gold {
		border-color: var(--accent-gold);
		color: #000;
		background-color: var(--accent-gold);
		font-weight: bold;
	}
	.service-tag:disabled {
		cursor: not-allowed;
		opacity: 0.9;
	}
	.computed-price {
		font-family: var(--font-serif);
		font-size: 1.5rem;
		color: var(--accent-gold);
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--card-border);
	}
	.service-status {
		font-size: 0.85rem;
		margin-top: 1rem;
		color: var(--text-secondary);
		background: rgba(0, 0, 0, 0.02);
		padding: 0.5rem 1rem;
		border-radius: 4px;
		border-left: 2px solid var(--accent-gold);
	}
	.suggested-vendors-section {
		margin: 2rem 0;
		padding-top: 2rem;
		border-top: 1px solid var(--card-border);
	}
	.section-label {
		font-size: 0.75rem;
		letter-spacing: 2px;
		text-transform: uppercase;
		color: var(--accent-gold);
		margin-bottom: 0.5rem;
		display: block;
		font-weight: bold;
	}
	.preliminary-note {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-bottom: 1.5rem;
		line-height: 1.4;
		font-style: italic;
	}
	.vendors-accordion {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.accordion-item {
		border: 1px solid var(--card-border);
		border-radius: 4px;
		overflow: hidden;
	}
	.accordion-header {
		width: 100%;
		text-align: left;
		padding: 1rem;
		background: rgba(0, 0, 0, 0.02);
		border: none;
		color: var(--text-primary);
		font-weight: bold;
		font-size: 0.9rem;
		cursor: pointer;
		display: flex;
		justify-content: space-between;
		align-items: center;
		transition: background 0.3s ease;
	}
	.accordion-header:hover {
		background: rgba(0, 0, 0, 0.05);
	}
	.accordion-content {
		padding: 1rem;
		background: #fff;
		font-size: 0.85rem;
		color: var(--text-secondary);
		line-height: 1.5;
		border-top: 1px solid var(--card-border);
	}
	.icon {
		font-size: 1.2rem;
		color: var(--accent-gold);
	}
	.package-breakdown-container {
		background-color: rgba(212, 175, 55, 0.03);
		border: 1px solid var(--accent-gold);
		border-radius: 4px;
		padding: 1.5rem;
		margin-bottom: 2rem;
	}
	.breakdown-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;
		margin-top: 1rem;
	}
	.breakdown-col h4 {
		color: var(--text-primary);
		font-size: 1rem;
		margin-bottom: 0.75rem;
		border-bottom: 1px dashed var(--card-border);
		padding-bottom: 0.5rem;
	}
	.breakdown-col ul {
		list-style: none;
		padding: 0;
		margin-bottom: 1.5rem;
	}
	.breakdown-col li {
		font-size: 0.85rem;
		color: var(--text-secondary);
		margin-bottom: 0.5rem;
		position: relative;
		padding-left: 1.2rem;
	}
	.breakdown-col li::before {
		content: '•';
		position: absolute;
		left: 0;
		color: var(--accent-gold);
	}
	@media (max-width: 768px) {
		.breakdown-grid {
			grid-template-columns: 1fr;
		}
	}

	/* Selection & Consultation styles */
	.selected-card {
		border-color: var(--accent-gold, #d4af37) !important;
		box-shadow: 0 4px 25px rgba(212, 175, 55, 0.15) !important;
	}
	.selected-badge {
		color: var(--accent-gold, #d4af37) !important;
		font-weight: bold;
	}
	.consultation-section {
		padding: 6rem 2rem;
		max-width: 900px;
		margin: 0 auto;
	}
	.consultation-form-card {
		background-color: #ffffff;
		border: 1px solid var(--card-border, #eaeaea);
		border-radius: 4px;
		padding: 3rem;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
	}
	.form-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}
	@media (max-width: 768px) {
		.form-grid {
			grid-template-columns: 1fr;
		}
		.consultation-form-card {
			padding: 1.5rem;
		}
	}
	.consultation-form-card textarea {
		width: 100%;
		background-color: transparent;
		border: none;
		border-bottom: 1.5px solid #b0aea8;
		padding: 0.75rem 0.5rem;
		color: var(--text-primary, #333333);
		font-family: var(--font-sans);
		font-size: 0.95rem;
		outline: none;
		resize: vertical;
		transition: border-bottom-color 0.3s ease;
		margin-bottom: 1.5rem;
	}
	.consultation-form-card textarea::placeholder {
		color: rgba(51, 51, 51, 0.35);
	}
	.consultation-form-card textarea:focus {
		border-bottom-color: var(--accent-gold, #d4af37);
	}
	.selected-summary-box {
		background-color: #fcfbf7;
		border: 1px solid #f2edd9;
		border-radius: 4px;
		padding: 1.5rem;
		margin: 2rem 0;
	}
	.selected-summary-box h4 {
		margin: 0 0 1rem 0;
		color: var(--accent-gold, #d4af37);
		font-size: 0.85rem;
		letter-spacing: 1px;
		font-weight: 600;
	}
	.selected-summary-box ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.selected-summary-box li {
		font-size: 0.9rem;
		margin-bottom: 0.5rem;
		color: var(--text-primary, #333333);
	}
	.success-message {
		text-align: center;
		padding: 2rem 0;
	}
	.success-icon {
		font-size: 3rem;
		display: block;
		margin-bottom: 1rem;
	}
	.success-message h3 {
		font-size: 1.8rem;
		color: #1a1a1a;
		margin-bottom: 1rem;
	}
	.contact-box {
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid #f0f0f0;
	}
	.contact-label {
		font-size: 0.75rem;
		letter-spacing: 2px;
		color: var(--text-secondary);
		margin-bottom: 0.5rem;
	}
	.contact-number {
		font-size: 2rem;
		color: var(--accent-gold, #d4af37);
		font-weight: bold;
		text-decoration: none;
	}
</style>
