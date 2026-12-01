import { Account, Client, ID, TablesDB } from 'appwrite';

export const APPWRITE_ENDPOINT = 'https://fra.cloud.appwrite.io/v1';
export const APPWRITE_PROJECT_ID = '6ad21b13002b66f94911';
export const APPWRITE_DATABASE_ID = '6ad7b4640029032fa929';

const client = new Client().setEndpoint(APPWRITE_ENDPOINT).setProject(APPWRITE_PROJECT_ID);

const account = new Account(client);
const tablesDB = new TablesDB(client);
const DATABASE_ID = APPWRITE_DATABASE_ID;

/** Check the configured Appwrite project once from the browser. */
export async function pingAppwrite() {
	return client.ping();
}

function toDocument(row: any) {
	return {
		...(row.data || row),
		$id: row.$id,
		$createdAt: row.$createdAt,
		$updatedAt: row.$updatedAt,
		$permissions: row.$permissions
	};
}

// Compatibility adapter for existing pages while data moves to TablesDB.
const databases = {
	async listDocuments(_databaseId: string, collectionId: string, queries: string[] = []) {
		const result = await tablesDB.listRows({ databaseId: DATABASE_ID, tableId: collectionId, queries });
		return { total: result.total, documents: result.rows.map(toDocument) };
	},
	async getDocument(_databaseId: string, collectionId: string, documentId: string) {
		return toDocument(await tablesDB.getRow({ databaseId: DATABASE_ID, tableId: collectionId, rowId: documentId }));
	},
	async createDocument(_databaseId: string, collectionId: string, documentId: string, data: Record<string, any>) {
		return toDocument(await tablesDB.createRow({ databaseId: DATABASE_ID, tableId: collectionId, rowId: documentId || ID.unique(), data }));
	},
	async updateDocument(_databaseId: string, collectionId: string, documentId: string, data: Record<string, any>) {
		return toDocument(await tablesDB.updateRow({ databaseId: DATABASE_ID, tableId: collectionId, rowId: documentId, data }));
	},
	async deleteDocument(_databaseId: string, collectionId: string, documentId: string) {
		return tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId: collectionId, rowId: documentId });
	}
};

export { client, account, databases };

