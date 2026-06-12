import { Client, Databases } from 'node-appwrite';
const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject('eventbright-v1'); // I don't know the project ID.
// Wait, in $lib/appwrite.ts, what is the endpoint and project?
