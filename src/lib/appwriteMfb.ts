import { Client, TablesDB } from 'appwrite';

export const MFB_PROJECT_ID = '6ad21b13002b66f94911';
export const MFB_DATABASE_ID = '6ad7b4640029032fa929';

export const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1';

export const client = new Client()
	.setEndpoint(APPWRITE_ENDPOINT)
	.setProject(MFB_PROJECT_ID);

export const tablesDB = new TablesDB(client);

/** Lightweight connectivity check used by the admin dashboard. */
export async function pingAppwrite() {
	return client.ping();
}
