import { Client, Databases, Query } from 'node-appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e');

const databases = new Databases(client);

async function check() {
    try {
        const response = await databases.listDocuments(
            '6a28694e0011040384f9',
            '6a286a170006c726ee39',
            [Query.limit(100), Query.orderDesc('$createdAt')]
        );
        const vendors = response.documents;
        const testVendor = vendors.find(v => v.name === 'Test Test');
        if (testVendor) {
            console.log("VENDOR FOUND:", testVendor.name, testVendor.location, testVendor.budgetTier, testVendor.price);
        } else {
            console.log("Not found.");
        }
    } catch (e) {
        console.error(e.message);
    }
}
check();
