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
const columnKey = 'lastPing';

try {
  await tables.getTable({ databaseId, tableId });
} catch (error) {
  if (error?.code !== 404) throw error;
  await tables.createTable({ databaseId, tableId, name: 'Keepalive', rowSecurity: false });
}

let column;
try {
  column = await tables.getColumn({ databaseId, tableId, key: columnKey });
} catch (error) {
  if (error?.code !== 404) throw error;
  column = await tables.createDatetimeColumn({
    databaseId,
    tableId,
    key: columnKey,
    required: false,
  });
}

const deadline = Date.now() + 30_000;
while (column.status !== 'available') {
  if (column.status === 'failed' || column.status === 'stuck') {
    throw new Error(`Column "${columnKey}" entered "${column.status}" state.`);
  }
  if (Date.now() > deadline) {
    throw new Error(`Timed out waiting for column "${columnKey}" (status: ${column.status}).`);
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
  column = await tables.getColumn({ databaseId, tableId, key: columnKey });
}

const now = new Date().toISOString();
await tables.upsertRow({ databaseId, tableId, rowId, data: { [columnKey]: now } });

console.log(`Appwrite heartbeat written at ${now}`);
