const { Client, Databases, Query } = require('node-appwrite');
const fs = require('fs');

const client = new Client()
	.setEndpoint('https://fra.cloud.appwrite.io/v1')
	.setProject('6a2867e2001e2d118f5e')
	.setKey(
		'standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3'
	);

const databases = new Databases(client);
const DB_ID = '6a28694e0011040384f9';
const COLLECTION_ID = '6a2972fe00315904ddee';

// Kerala cities where EventBright operates
const CITIES = [
	'Thrissur',
	'Ernakulam',
	'Kochi',
	'Kozhikode',
	'Palakkad',
	'Malappuram',
	'Kannur',
	'Alapuzha',
	'Kollam',
	'Thiruvananthapuram',
	'Kottayam',
	'Thrissur, Ernakulam',
	'Ernakulam, Kochi',
	'Thrissur, Palakkad',
	'Kozhikode, Malappuram',
	'Kannur, Kozhikode',
	'Kollam, Thiruvananthapuram',
	'Kochi, Ernakulam',
	'Thrissur, Ernakulam, Kochi',
	'Kozhikode, Malappuram, Kannur'
];

function pick(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}

function sleep(ms) {
	return new Promise((r) => setTimeout(r, ms));
}

async function fetchAllDocs() {
	let all = [];
	let offset = 0;
	while (true) {
		const res = await databases.listDocuments(DB_ID, COLLECTION_ID, [
			Query.limit(100),
			Query.offset(offset)
		]);
		all = all.concat(res.documents);
		if (all.length >= res.total) break;
		offset += 100;
	}
	return all;
}

async function run() {
	console.log('📍 Fetching all vendors from Appwrite...');
	const docs = await fetchAllDocs();
	console.log(`Found ${docs.length} vendors. Randomizing locations...`);

	let updated = 0;
	let failed = 0;

	for (let i = 0; i < docs.length; i++) {
		const doc = docs[i];
		const newLocation = pick(CITIES);
		try {
			await databases.updateDocument(DB_ID, COLLECTION_ID, doc.$id, {
				location: newLocation
			});
			updated++;
			process.stdout.write(`\r✅ ${updated}/${docs.length} updated...`);
			if (i % 10 === 9) await sleep(200);
		} catch (e) {
			failed++;
			console.error(`\n❌ Failed [${doc.name}]: ${e.message}`);
		}
	}

	// Also update local vendors.json
	console.log('\n\n📝 Updating local vendors.json...');
	const local = JSON.parse(fs.readFileSync('./src/lib/vendors.json', 'utf-8'));
	const updated_local = local.map((v) => ({ ...v, Location: pick(CITIES) }));
	fs.writeFileSync('./src/lib/vendors.json', JSON.stringify(updated_local, null, 2));
	console.log(`✅ vendors.json updated with randomized locations.`);

	console.log(`\n🎉 Done! ${updated} Appwrite records updated, ${failed} failed.`);
}

run();
