const fs = require('fs');

const vendors = [
	// CATERING
	{
		name: 'Mango Catering',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},
	{
		name: '100 Catering',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},
	{
		name: 'Marvel Catering',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},
	{
		name: 'Krishna Catering',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},
	{
		name: 'Miracle Catering',
		cat: 'Catering',
		loc: 'Palakkad',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},
	{
		name: 'Classic Catering',
		cat: 'Catering',
		loc: 'Alapuzha',
		tier: 'Budget, Standard, Semi Premium, Premium, Luxury',
		price:
			'{"budget": "₹250/plate", "standard": "₹250/plate", "semipremium": "₹250/plate", "premium": "₹250/plate", "luxury": "₹250/plate"}'
	},

	{
		name: 'Dream Choice',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Standard, Semi Premium, Premium, Luxury',
		price:
			'{"standard": "₹300/plate", "semipremium": "₹300/plate", "premium": "₹300/plate", "luxury": "₹300/plate"}'
	},
	{
		name: 'Dwaraka Catering',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Standard, Semi Premium, Premium, Luxury',
		price:
			'{"standard": "₹300/plate", "semipremium": "₹300/plate", "premium": "₹300/plate", "luxury": "₹300/plate"}'
	},

	{
		name: 'Pereppadan Food Court',
		cat: 'Catering',
		loc: 'Thrissur, Ernakulam',
		tier: 'Semi Premium, Premium, Luxury',
		price: '{"semipremium": "₹450/plate", "premium": "₹450/plate", "luxury": "₹450/plate"}'
	},
	{
		name: 'Metro Catering',
		cat: 'Catering',
		loc: 'Kannur',
		tier: 'Semi Premium, Premium, Luxury',
		price: '{"semipremium": "₹400/plate", "premium": "₹400/plate", "luxury": "₹400/plate"}'
	},
	{
		name: 'Priyam Catering',
		cat: 'Catering',
		loc: 'Malapuram',
		tier: 'Semi Premium, Premium, Luxury',
		price: '{"semipremium": "₹400/plate", "premium": "₹400/plate", "luxury": "₹400/plate"}'
	},

	// PHOTOGRAPHY
	{
		name: '365 Photography',
		cat: 'Photography',
		loc: 'Anywhere In India',
		tier: 'Budget, Standard, Semi Premium',
		price: '{"budget": "₹20,000", "standard": "₹20,000", "semipremium": "₹20,000"}'
	},
	{
		name: 'Ad On Wedding',
		cat: 'Photography',
		loc: 'Anywhere In India',
		tier: 'Budget, Standard, Semi Premium',
		price: '{"budget": "₹20,000", "standard": "₹20,000", "semipremium": "₹20,000"}'
	},
	{
		name: 'Stories by Mistic Castle',
		cat: 'Photography',
		loc: 'Anywhere In India',
		tier: 'Budget, Standard, Semi Premium',
		price: '{"budget": "₹25,000", "standard": "₹25,000", "semipremium": "₹25,000"}'
	},
	{
		name: 'Black Media',
		cat: 'Photography',
		loc: 'Anywhere In India',
		tier: 'Budget, Standard, Semi Premium',
		price: '{"budget": "₹25,000", "standard": "₹25,000", "semipremium": "₹25,000"}'
	},

	{
		name: 'XD Creation Photography',
		cat: 'Photography',
		loc: 'Anywhere In India',
		tier: 'Premium, Luxury',
		price: '{"premium": "₹75,000", "luxury": "₹75,000"}'
	},

	// DECORATION
	{
		name: 'Carmel Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium',
		price:
			'{"budget": "₹25,000", "standard": "₹25,000", "semipremium": "₹25,000", "premium": "₹25,000"}'
	},
	{
		name: 'Wedlock Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium',
		price:
			'{"budget": "₹30,000", "standard": "₹30,000", "semipremium": "₹30,000", "premium": "₹30,000"}'
	},
	{
		name: 'Zam Zam Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium',
		price:
			'{"budget": "₹30,000", "standard": "₹30,000", "semipremium": "₹30,000", "premium": "₹30,000"}'
	},
	{
		name: 'Butterfly Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Budget, Standard, Semi Premium, Premium',
		price:
			'{"budget": "₹35,000", "standard": "₹35,000", "semipremium": "₹35,000", "premium": "₹35,000"}'
	},
	{
		name: 'Dina Events',
		cat: 'Stage Decoration',
		loc: 'Kollam',
		tier: 'Budget, Standard, Semi Premium, Premium',
		price:
			'{"budget": "₹35,000", "standard": "₹35,000", "semipremium": "₹35,000", "premium": "₹35,000"}'
	},

	{
		name: 'Macaw Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Standard, Semi Premium, Premium',
		price: '{"standard": "₹50,000", "semipremium": "₹50,000", "premium": "₹50,000"}'
	},
	{
		name: 'V Cube Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Standard, Semi Premium, Premium',
		price: '{"standard": "₹60,000", "semipremium": "₹60,000", "premium": "₹60,000"}'
	},

	{
		name: 'Signature Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Semi Premium, Premium, Luxury',
		price: '{"semipremium": "₹80,000", "premium": "₹80,000", "luxury": "₹80,000"}'
	},
	{
		name: 'Cerebral Events',
		cat: 'Stage Decoration',
		loc: 'Thrissur, Ernakulam',
		tier: 'Semi Premium, Premium, Luxury',
		price: '{"semipremium": "₹1,00,000", "premium": "₹1,00,000", "luxury": "₹1,00,000"}'
	}
];

const output = vendors.map((v) => ({
	'Vendor Name': v.name,
	Category: v.cat,
	Location: v.loc,
	'Budget Tier': v.tier,
	Price: v.price,
	Services: v.cat,
	Description: ''
}));

fs.writeFileSync('./src/lib/vendors.json', JSON.stringify(output, null, 2));
