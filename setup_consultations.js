import { Client, Databases } from 'node-appwrite';

const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e')
    .setKey('standard_4d184faab713d65d93126180561097442f6befb3be65225137816f3ca43d4490eb94cba988557fd82a07f458f07a657b02bdc2ca3d0efd8c0afaa0c3c5f9a1f51d7762207ad6657513f2abc78a2fde3401055e35d1c9597bd571b8c108e7cd6f95c7f7e0160061c7bf865c8cc51e3d7aad0856ac7e0931a2225744cc41c6a2c3');

const databases = new Databases(client);

async function setup() {
    const dbId = '6a28694e0011040384f9';
    let colId = 'Consultations';
    
    try {
        await databases.create(dbId, colId, 'Consultations');
        console.log('Collection created!');
    } catch(e) {
        console.log('Collection might exist:', e.message);
    }
    
    // Add attributes
    const attrs = [
      { id: 'name', size: 255 },
      { id: 'phone', size: 50 },
      { id: 'email', size: 255 },
      { id: 'address', size: 500 },
      { id: 'requirements', size: 5000 },
      { id: 'budgetTier', size: 100 },
      { id: 'city', size: 100 },
      { id: 'tradition', size: 100 },
      { id: 'diet', size: 100 },
      { id: 'guestCount', size: 50 },
      { id: 'selectedVendors', size: 5000 }
    ];

    for (let attr of attrs) {
        try {
            await databases.createStringAttribute(dbId, colId, attr.id, attr.size, false, '', false);
            console.log('Added attr:', attr.id);
        } catch(e) { console.log('Attr exists or error:', attr.id, e.message); }
    }
}
setup();
