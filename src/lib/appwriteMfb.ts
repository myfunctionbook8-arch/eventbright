import { Client, TablesDB } from 'appwrite';

export const MFB_PROJECT_ID = '6ad21b13002b66f94911';
export const MFB_DATABASE_ID = '6ad7b4640029032fa929';

const client = new Client()
	.setEndpoint('https://fra.cloud.appwrite.io/v1')
	.setProject(MFB_PROJECT_ID);

export const tablesDB = new TablesDB(client);
