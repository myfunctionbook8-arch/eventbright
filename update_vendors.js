import { Client, Databases, Permission, Role } from 'node-appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e')
    .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);
const dbId = '6a28694e0011040384f9';
const vendorsColId = '6a2972fe00315904ddee';

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
    try {
        console.log("Adding attributes to Vendors collection...");
        try { await databases.createIntegerAttribute(dbId, vendorsColId, 'discount', false, 0, 100); } catch(e){ console.log(e.message) }
        try { await databases.createIntegerAttribute(dbId, vendorsColId, 'eventsDone', false, 0, 10000); } catch(e){ console.log(e.message) }
        try { await databases.createStringAttribute(dbId, vendorsColId, 'starRating', 255, false); } catch(e){ console.log(e.message) }

        console.log("Setting up PackageInquiries collection...");
        try {
            await databases.createCollection(dbId, 'PackageInquiries', 'PackageInquiries', [Permission.read(Role.any()), Permission.write(Role.any())]);
            await sleep(2000);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'name', 255, true);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'phone', 255, true);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'email', 255, true);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'vendorId', 255, true);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'vendorName', 255, true);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'tierId', 255, false);
            await databases.createStringAttribute(dbId, 'PackageInquiries', 'message', 2000, false);
        } catch(e) { console.log("PackageInquiries error or exists:", e.message) }

        console.log("Waiting for attributes to be ready...");
        await sleep(5000);

        let res = await databases.listDocuments(dbId, vendorsColId);
        let docs = res.documents;
        console.log(`Found ${docs.length} vendors to update.`);
        
        for (let doc of docs) {
            let discount = Math.floor(Math.random() * 6) + 5; // 5 to 10
            let eventsDone = Math.floor(Math.random() * 50) + 1; // 1 to 50
            let starRating = Math.random() < 0.5 ? '4★' : '5★';
            
            try {
                await databases.updateDocument(dbId, vendorsColId, doc.$id, {
                    discount, eventsDone, starRating
                });
                console.log(`Updated ${doc.name}`);
            } catch(e) {
                console.log(`Error updating ${doc.name}:`, e.message);
            }
        }
        console.log("Done updating databases.");
    } catch(e) {
        console.error(e);
    }
}
run();
