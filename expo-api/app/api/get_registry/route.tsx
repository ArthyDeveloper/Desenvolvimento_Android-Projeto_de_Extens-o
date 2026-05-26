import { MongoClient } from "mongodb";
import { corsHeaders } from "@/libs/cors";

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function GET(){
  const client = await new MongoClient(process.env.MONGODB_URI!).connect();
  const database = client.db("ExpoApp");
  const collection = database.collection("Registry");
  const documents = await collection.find({doc_type:"registry"}).toArray();
  return Response.json(documents, {headers:corsHeaders});
}