import { Client, Databases, ID, Permission, Role } from 'node-appwrite';
import fs from 'fs';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e')
    .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);
const dbId = '6a28694e0011040384f9';

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
    try {
        console.log("Setting up Settings collection...");
        const settingsCol = await databases.createCollection(dbId, 'Settings', 'Settings', [Permission.read(Role.any()), Permission.write(Role.any())]);
        await databases.createStringAttribute(dbId, 'Settings', 'phoneNumber', 255, true);
        
        console.log("Setting up Contacts collection...");
        const contactsCol = await databases.createCollection(dbId, 'Contacts', 'Contacts', [Permission.read(Role.any()), Permission.write(Role.any())]);
        await databases.createStringAttribute(dbId, 'Contacts', 'name', 255, true);
        await databases.createStringAttribute(dbId, 'Contacts', 'email', 255, true);
        await databases.createStringAttribute(dbId, 'Contacts', 'phone', 255, true);
        await databases.createStringAttribute(dbId, 'Contacts', 'message', 2000, true);

        console.log("Setting up Consultations collection...");
        const consultCol = await databases.createCollection(dbId, 'Consultations', 'Consultations', [Permission.read(Role.any()), Permission.write(Role.any())]);
        await databases.createStringAttribute(dbId, 'Consultations', 'name', 255, true);
        await databases.createStringAttribute(dbId, 'Consultations', 'phone', 255, true);
        await databases.createStringAttribute(dbId, 'Consultations', 'email', 255, true);
        await databases.createStringAttribute(dbId, 'Consultations', 'address', 255, true);
        await databases.createStringAttribute(dbId, 'Consultations', 'requirements', 5000, false);
        await databases.createStringAttribute(dbId, 'Consultations', 'selectedVendors', 5000, false);

        console.log("Setting up Packages collection...");
        const packagesCol = await databases.createCollection(dbId, 'Packages', 'Packages', [Permission.read(Role.any()), Permission.write(Role.any())]);
        await databases.createStringAttribute(dbId, 'Packages', 'tierId', 255, true); // budget, moderate, premium
        await databases.createStringAttribute(dbId, 'Packages', 'title', 255, true);
        await databases.createStringAttribute(dbId, 'Packages', 'price', 255, true);
        await databases.createStringAttribute(dbId, 'Packages', 'vendors', 2000, true);
        
        console.log("Waiting for attributes...");
        await sleep(5000);

        // Seed data
        try { await databases.createDocument(dbId, 'Settings', 'main_settings', { phoneNumber: '+91 98451 29384' }); } catch(e){}
        try { await databases.createDocument(dbId, 'Packages', 'budget', { tierId: 'budget', title: 'The Essential', price: '₹2.5 Lakhs', vendors: 'Catering: Standard\nPhoto: Traditional\nDecor: Basic Setup' }); } catch(e){}
        try { await databases.createDocument(dbId, 'Packages', 'moderate', { tierId: 'moderate', title: 'The Elevated', price: '₹5.5 Lakhs', vendors: 'Catering: Premium\nPhoto: Candid & Traditional\nDecor: Floral Setup' }); } catch(e){}
        try { await databases.createDocument(dbId, 'Packages', 'premium', { tierId: 'premium', title: 'The Signature', price: '₹12 Lakhs', vendors: 'Catering: Multi-cuisine\nPhoto: Cinematic\nDecor: Custom Theme' }); } catch(e){}

        console.log("Database setup complete.");
    } catch (e) {
        console.error("Error:", e);
    }
}
run();
