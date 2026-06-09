import { Client, Account, Databases } from "appwrite";

const client = new Client()
    .setEndpoint("https://fra.cloud.appwrite.io/v1")
    .setProject("6a2867e2001e2d118f5e");

const account = new Account(client);
const databases = new Databases(client);

export { client, account, databases };
