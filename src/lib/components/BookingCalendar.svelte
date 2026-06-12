<script lang="ts">
	let {
		bookedDates = $bindable([]),
		selectedDate = $bindable(''),
		onSelect,
		adminMode = false
	} = $props<{
		bookedDates?: string[];
		selectedDate?: string;
		onSelect?: (date: string) => void;
		adminMode?: boolean;
	}>();

	let currentDate = new Date();
	// Default to current month/year
	let currentMonth = $state(currentDate.getMonth());
	let currentYear = $state(currentDate.getFullYear());

	const monthNames = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December'
	];

	function getDaysInMonth(year: number, month: number) {
		return new Date(year, month + 1, 0).getDate();
	}

	function getFirstDayOfMonth(year: number, month: number) {
		return new Date(year, month, 1).getDay();
	}

	function prevMonth() {
		if (currentMonth === 0) {
			currentMonth = 11;
			currentYear--;
		} else {
			currentMonth--;
		}
	}

	function nextMonth() {
		if (currentMonth === 11) {
			currentMonth = 0;
			currentYear++;
		} else {
			currentMonth++;
		}
	}

	let calendarDays = $derived.by(() => {
		const days = [];
		const daysInMonth = getDaysInMonth(currentYear, currentMonth);
		const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

		// Pad empty days
		for (let i = 0; i < firstDay; i++) {
			days.push(null);
		}

		for (let i = 1; i <= daysInMonth; i++) {
			const d = new Date(currentYear, currentMonth, i);
			// format YYYY-MM-DD
			const yyyy = d.getFullYear();
			const mm = String(d.getMonth() + 1).padStart(2, '0');
			const dd = String(d.getDate()).padStart(2, '0');
			const dateStr = `${yyyy}-${mm}-${dd}`;

			const today = new Date();
			today.setHours(0, 0, 0, 0);
			const isPast = d < today;
			const isBooked = bookedDates.includes(dateStr);

			days.push({
				day: i,
				dateStr: dateStr,
				isBooked: isBooked,
				isPast: isPast,
				isAvailable: !isPast && !isBooked
			});
		}
		return days;
	});
</script>

<div class="calendar-container">
	<div class="calendar-header">
		<button type="button" class="nav-btn" onclick={prevMonth}>&lt;</button>
		<div class="month-label">{monthNames[currentMonth]} {currentYear}</div>
		<button type="button" class="nav-btn" onclick={nextMonth}>&gt;</button>
	</div>

	<div class="weekdays">
		<span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span
			>Sa</span
		>
	</div>

	<div class="days-grid">
		{#each calendarDays as d}
			{#if d === null}
				<div class="empty-day"></div>
			{:else}
				<button
					type="button"
					class="day-btn {d.isBooked ? 'booked' : ''} {d.isPast ? 'past' : ''} {selectedDate ===
						d.dateStr && !adminMode
						? 'selected'
						: ''}"
					disabled={adminMode ? d.isPast : !d.isAvailable}
					onclick={() => {
						if (adminMode && !d.isPast) {
							if (bookedDates.includes(d.dateStr)) {
								bookedDates = bookedDates.filter((bd) => bd !== d.dateStr);
							} else {
								bookedDates = [...bookedDates, d.dateStr].sort();
							}
						} else if (!adminMode && d.isAvailable) {
							selectedDate = d.dateStr;
							if (onSelect) onSelect(d.dateStr);
						}
					}}
				>
					{d.day}
				</button>
			{/if}
		{/each}
	</div>

	<div class="legend">
		<div class="legend-item"><span class="box available"></span> Available</div>
		<div class="legend-item"><span class="box booked"></span> Booked</div>
	</div>
</div>

<style>
	.calendar-container {
		background: #fff;
		border: 1px solid var(--card-border, #eee);
		border-radius: 8px;
		padding: 1rem;
		font-family: var(--font-sans, sans-serif);
		max-width: 350px;
		margin: 0 auto;
	}
	.calendar-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}
	.month-label {
		font-weight: bold;
		color: var(--text-primary, #333);
	}
	.nav-btn {
		background: none;
		border: 1px solid #ddd;
		border-radius: 4px;
		padding: 0.2rem 0.6rem;
		cursor: pointer;
		font-weight: bold;
		color: #555;
	}
	.nav-btn:hover {
		background: #f5f5f5;
	}
	.weekdays {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		text-align: center;
		font-size: 0.8rem;
		color: var(--text-secondary, #777);
		margin-bottom: 0.5rem;
		font-weight: bold;
	}
	.days-grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 0.25rem;
	}
	.empty-day {
		padding: 0.5rem;
	}
	.day-btn {
		background: #f9f9f9;
		border: 1px solid #eee;
		border-radius: 4px;
		padding: 0.5rem 0;
		cursor: pointer;
		font-size: 0.9rem;
		transition: all 0.2s ease;
		color: #333;
	}
	.day-btn:hover:not(:disabled) {
		background: var(--accent-gold, #d4af37);
		color: #fff;
		border-color: var(--accent-gold, #d4af37);
	}
	.day-btn.selected {
		background: var(--accent-gold, #d4af37);
		color: #fff;
		border-color: var(--accent-gold, #d4af37);
		font-weight: bold;
	}
	.day-btn.booked {
		background: #ffebee;
		color: #d32f2f;
		border-color: #ffcdd2;
	}
	.day-btn.booked:disabled {
		text-decoration: line-through;
		cursor: not-allowed;
		opacity: 0.7;
	}
	.day-btn.past {
		background: #f0f0f0;
		color: #aaa;
		cursor: not-allowed;
		border-color: #eee;
	}
	.legend {
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		margin-top: 1rem;
		font-size: 0.8rem;
		color: #555;
	}
	.legend-item {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.box {
		width: 12px;
		height: 12px;
		border-radius: 2px;
	}
	.box.available {
		background: #f9f9f9;
		border: 1px solid #ccc;
	}
	.box.booked {
		background: #ffebee;
		border: 1px solid #ffcdd2;
	}
</style>
