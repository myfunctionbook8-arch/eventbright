const { Client, Databases, ID, Query } = require('node-appwrite');
const fs = require('fs');

const client = new Client()
  .setEndpoint('https://fra.cloud.appwrite.io/v1')
  .setProject('6a2867e2001e2d118f5e')
  .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);
const DB_ID = '6a28694e0011040384f9';
const COL_ID = '6a2972fe00315904ddee';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function deleteAll() {
  console.log('Fetching existing vendors...');
  let deleted = 0;
  let hasMore = true;
  while (hasMore) {
    const res = await databases.listDocuments(DB_ID, COL_ID, [Query.limit(100)]);
    if (res.documents.length === 0) { hasMore = false; break; }
    for (const doc of res.documents) {
      await databases.deleteDocument(DB_ID, COL_ID, doc.$id);
      deleted++;
      if (deleted % 20 === 0) console.log(`  Deleted ${deleted}...`);
    }
  }
  console.log(`Done deleting ${deleted} old vendors.`);
}

async function uploadAll(vendors) {
  let count = 0;
  for (const v of vendors) {
    try {
      await databases.createDocument(DB_ID, COL_ID, ID.unique(), {
        name: v['Vendor Name'] || '',
        category: v['Category'] || '',
        location: v['Location'] || '',
        budgetTier: v['Budget Tier'] || '',
        price: v['Price'] || '',
        services: v['Services'] || '',
        description: v['Description'] || '',
        tradition: v['tradition'] || '',
        diet: v['diet'] || '',
      });
      count++;
      if (count % 25 === 0) console.log(`  Uploaded ${count}/${vendors.length}...`);
    } catch (e) {
      console.error(`  FAILED: ${v['Vendor Name']} — ${e.message}`);
    }
    // small delay to avoid rate limits
    await sleep(50);
  }
  console.log(`\nUpload complete: ${count}/${vendors.length} vendors.`);
}

async function run() {
  try {
    await deleteAll();
    console.log('\nLoading new vendors from vendors.json...');
    const vendors = JSON.parse(fs.readFileSync('./src/lib/vendors.json', 'utf-8'));
    console.log(`Uploading ${vendors.length} vendors...`);
    await uploadAll(vendors);
    console.log('\nAll done!');
  } catch (e) {
    console.error('Fatal error:', e);
  }
}

run();
