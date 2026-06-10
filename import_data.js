import { Client, Databases, ID, Permission, Role } from 'node-appwrite';
import fs from 'fs';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e')
    .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
    try {
        const dbId = '6a28694e0011040384f9';
        console.log(`Using Database ID: ${dbId}`);

        console.log("Creating collection...");
        const collection = await databases.createCollection(
            dbId,
            ID.unique(),
            'Vendors',
            [
               Permission.read(Role.any()),
               Permission.create(Role.any()),
               Permission.update(Role.any()),
               Permission.delete(Role.any())
            ]
        );
        console.log(`Collection created: ${collection.$id}`);

        console.log("Creating attributes...");
        await databases.createStringAttribute(dbId, collection.$id, 'name', 255, true);
        await databases.createStringAttribute(dbId, collection.$id, 'category', 255, true);
        await databases.createStringAttribute(dbId, collection.$id, 'location', 255, true);
        await databases.createStringAttribute(dbId, collection.$id, 'budgetTier', 255, true);
        await databases.createStringAttribute(dbId, collection.$id, 'price', 1000, false);
        await databases.createStringAttribute(dbId, collection.$id, 'services', 500, true);
        await databases.createStringAttribute(dbId, collection.$id, 'description', 2000, false);
        
        console.log("Waiting for attributes to be available...");
        let available = false;
        while (!available) {
            await sleep(2000);
            const attrs = await databases.listAttributes(dbId, collection.$id);
            available = attrs.attributes.every(attr => attr.status === 'available');
            if (available) console.log("All attributes are available!");
            else console.log("Still waiting for attributes to provision...");
        }

        console.log("Reading vendors.json...");
        const rawData = fs.readFileSync('./src/lib/vendors.json', 'utf-8');
        const vendors = JSON.parse(rawData);

        console.log(`Importing ${vendors.length} vendors...`);
        let count = 0;
        for (const vendor of vendors) {
            try {
                await databases.createDocument(
                    dbId,
                    collection.$id,
                    ID.unique(),
                    {
                        name: vendor['Vendor Name'] || '',
                        category: vendor['Category'] || '',
                        location: vendor['Location'] || '',
                        budgetTier: vendor['Budget Tier'] || '',
                        price: vendor['Price'] || '',
                        services: vendor['Services'] || '',
                        description: vendor['Description'] || ''
                    }
                );
                count++;
                if (count % 10 === 0) console.log(`Imported ${count}/${vendors.length}...`);
            } catch (err) {
                console.error(`Failed to import vendor: ${vendor['Vendor Name']}`, err.message);
            }
        }

        console.log(`\nImport complete! Imported ${count}/${vendors.length} vendors.`);
        console.log(`\n--- IMPORTANT ---`);
        console.log(`DATABASE_ID=${dbId}`);
        console.log(`COLLECTION_ID=${collection.$id}`);
        console.log(`-----------------\n`);

        // Update the files automatically
        console.log("Updating files with new IDs...");
        let aiPlanner = fs.readFileSync('./src/lib/components/AiPlanner.svelte', 'utf-8');
        aiPlanner = aiPlanner.replace(/const DATABASE_ID = '[^']+';/, `const DATABASE_ID = '${dbId}';`);
        aiPlanner = aiPlanner.replace(/const COLLECTION_ID = '[^']+';/, `const COLLECTION_ID = '${collection.$id}';`);
        fs.writeFileSync('./src/lib/components/AiPlanner.svelte', aiPlanner);

        let dashboard = fs.readFileSync('./src/routes/admin/vendors/+page.svelte', 'utf-8');
        dashboard = dashboard.replace(/const DATABASE_ID = '[^']+';/, `const DATABASE_ID = '${dbId}';`);
        dashboard = dashboard.replace(/const COLLECTION_ID = '[^']+';/, `const COLLECTION_ID = '${collection.$id}';`);
        fs.writeFileSync('./src/routes/admin/vendors/+page.svelte', dashboard);

        console.log("Files updated successfully.");

    } catch (e) {
        console.error("Error setting up database:", e);
    }
}

run();
