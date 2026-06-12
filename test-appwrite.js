import { Client, Databases } from 'appwrite';

const client = new Client()
	.setEndpoint('https://fra.cloud.appwrite.io/v1')
	.setProject('6a2867e2001e2d118f5e');

const databases = new Databases(client);

async function test() {
	try {
		const response = await databases.listDocuments('6a28694e0011040384f9', '6a2972fe00315904ddee');
		console.log('SUCCESS', response.documents.length);
		console.log(response.documents[0]);
	} catch (e) {
		console.error('ERROR', e);
	}
}
test();
