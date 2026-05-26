import { NextRequest } from "next/server";
import { corsHeaders } from "@/libs/cors";

async function fetch_api(
  route: string,
  method: "GET" | "POST",
  body: object = {}
) {
  const response = await fetch(route, {
    method,
    headers: {
      "Content-Type": "application/json",
    },

    // GET requests should NOT have body
    ...(method === "POST" && {
      body: JSON.stringify(body),
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed request: ${response.status}`);
  }

  return response.json();
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(req: NextRequest) {
  try {
    const requisition = await req.json();

    const route = requisition.route;
    const body_data = requisition.data;
    
    console.log(route)

    // GET REGISTRY
    if (route === "get_registry") {
      const response = await fetch_api(
        `${process.env.DOMAIN_URL}/api/${route}`,
        "GET"
      );

      return Response.json(response,{headers:corsHeaders});
    }

    // SEND REGISTRY
    if (route === "add_registry") {
      const response = await fetch_api(
        `${process.env.DOMAIN_URL}/api/${route}`,
        "POST",
        body_data
      );

      return Response.json(response,{headers:corsHeaders});
    }

    // DELETE REGISTRY
    if (route === "del_registry") {
      const response = await fetch_api(
        `${process.env.DOMAIN_URL}/api/${route}`,
        "POST",
        body_data
      );

      return Response.json(response,{headers:corsHeaders});
    }

    // Unknown route
    return Response.json(
      {
        error: "Invalid route",
        route: route,
        status: 400,
      },{headers:corsHeaders}
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error: "Internal server error",
        status: 500,
      },{headers:corsHeaders}
    );
  }
}