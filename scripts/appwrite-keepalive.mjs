import { Client, TablesDB } from 'node-appwrite';

const endpoint = process.env.APPWRITE_ENDPOINT;
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const databaseId = process.env.APPWRITE_DATABASE_ID;

if (!endpoint || !projectId || !apiKey || !databaseId) {
  throw new Error('APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY, and APPWRITE_DATABASE_ID are required.');
}

const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
const tables = new TablesDB(client);
const tableId = 'Keepalive';
const rowId = 'heartbeat';

try {
  await tables.getTable({ databaseId, tableId });
} catch (error) {
  if (error?.code !== 404) throw error;
  await tables.createTable({ databaseId, tableId, name: 'Keepalive', rowSecurity: false });
}

const data = { lastPing: new Date().toISOString() };

try {
  await tables.getRow({ databaseId, tableId, rowId });
  await tables.updateRow({ databaseId, tableId, rowId, data });
} catch (error) {
  if (error?.code !== 404) throw error;
  await tables.createRow({ databaseId, tableId, rowId, data });
}
  await tables.createRow({ databaseId, tableId, rowId, data: {} });
}

console.log(`Appwrite heartbeat written at ${new Date().toISOString()}`);
