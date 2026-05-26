import { MongoClient } from "mongodb";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest){
  const body = await req.json();
  const doc_num = body.doc_num;

  const client = await new MongoClient(process.env.MONGODB_URI!).connect();
  const database = await client.db("ExpoApp");
  const collection = await database.collection("Registry");
  const count_doc = await collection.findOne({doc_type: "count"})

  const insertion = await collection.deleteOne({doc_num:doc_num})
  if (insertion.acknowledged) {
    return Response.json({"status":"Success!"});
  }
  
  return Response.json({"status":"Something went wrong!"});
}