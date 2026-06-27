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

const ALL_CITIES = 'Thrissur, Ernakulam, Kochi, Kozhikode, Palakkad, Malappuram, Kannur, Alapuzha, Kollam, Thiruvananthapuram, Kottayam';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchAllDocs() {
	let all = [], offset = 0;
	while (true) {
		const res = await databases.listDocuments(DB_ID, COLLECTION_ID, [Query.limit(100), Query.offset(offset)]);
		all = all.concat(res.documents);
		if (all.length >= res.total) break;
		offset += 100;
	}
	return all;
}

async function run() {
	console.log('📍 Fetching all vendors...');
	const docs = await fetchAllDocs();
	console.log(`Found ${docs.length} vendors. Setting all cities...`);

	let updated = 0, failed = 0;
	for (let i = 0; i < docs.length; i++) {
		try {
			await databases.updateDocument(DB_ID, COLLECTION_ID, docs[i].$id, { location: ALL_CITIES });
			updated++;
			process.stdout.write(`\r✅ ${updated}/${docs.length} updated...`);
			if (i % 10 === 9) await sleep(200);
		} catch (e) {
			failed++;
			console.error(`\n❌ [${docs[i].name}]: ${e.message}`);
		}
	}

	// Update local vendors.json too
	const local = JSON.parse(fs.readFileSync('./src/lib/vendors.json', 'utf-8'));
	fs.writeFileSync('./src/lib/vendors.json', JSON.stringify(
		local.map(v => ({ ...v, Location: ALL_CITIES })), null, 2
	));

	console.log(`\n\n🎉 Done! ${updated} updated, ${failed} failed.`);
}

run();
