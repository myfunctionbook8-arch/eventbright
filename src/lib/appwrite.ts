import { Account, Client, ID, TablesDB } from 'appwrite';

const client = new Client()
	.setEndpoint('https://fra.cloud.appwrite.io/v1')
	.setProject('6ad21b13002b66f94911');

const account = new Account(client);
const tablesDB = new TablesDB(client);
const DATABASE_ID = '6ad7b4640029032fa929';

function toDocument(row: any) {
	return { ...row.data, $id: row.$id, $createdAt: row.$createdAt, $updatedAt: row.$updatedAt, $permissions: row.$permissions };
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
