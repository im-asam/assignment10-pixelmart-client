import { MongoClient, type Db } from "mongodb";
const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/pixelmart-build-placeholder";
declare global { var _pmMongoClient: MongoClient | undefined; }
const mongoClient = global._pmMongoClient ?? (global._pmMongoClient = new MongoClient(uri));
export const db: Db = mongoClient.db();
export { mongoClient };
