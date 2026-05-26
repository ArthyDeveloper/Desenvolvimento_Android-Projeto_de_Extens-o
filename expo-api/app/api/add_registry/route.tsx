import { MongoClient } from "mongodb";
import { NextRequest } from "next/server";
import { corsHeaders } from "@/libs/cors";

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest){
  const body = await req.json();
  const reg_type = body.reg_type;
  const user_id = body.user_id;
  const product_code = body.product_code;

  const product_price = body.product_price
  const product_qtd = body.product_qtd;

  const client = await new MongoClient(process.env.MONGODB_URI!).connect();
  const database = await client.db("ExpoApp");
  const collection = await database.collection("Registry");
  const count_doc = await collection.findOne({doc_type: "count"})
  const current_count = count_doc!.doc_count + 1;

  if (reg_type === "preço"){
    const insertion = await collection.insertOne({doc_type:"registry", doc_num:current_count, user_id:user_id, product_code:product_code, product_price:product_price})
    if (insertion.acknowledged) {
      await collection.updateOne({doc_type: "count"}, {$inc: {doc_count:1}})
      return Response.json({"status":"Success!"});
    }
  } else if (reg_type === "estoque"){
    const insertion = await collection.insertOne({doc_type:"registry", doc_num:current_count, user_id:user_id, product_code:product_code, product_qtd:product_qtd})
    if (insertion.acknowledged) {
      await collection.updateOne({doc_type: "count"}, {$inc: {doc_count:1}})
      return Response.json({"status":"Success!"}, {headers:corsHeaders});
    }
  }
  
  return Response.json({"status":"Something went wrong!"}, {headers:corsHeaders});
}