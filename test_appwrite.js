import { Client, Databases } from 'node-appwrite';
const client = new Client()
    .setEndpoint('https://fra.cloud.appwrite.io/v1')
    .setProject('6a2867e2001e2d118f5e');

const databases = new Databases(client);

databases.getDocument('6a28694e0011040384f9', 'Settings', 'main_settings')
    .then(console.log)
    .catch(console.error);
