import { loadEnv } from "vite";

export async function GET() {
  const data = {
    env: {
      CONTENT_REGION: import.meta.env.CONTENT_REGION,
      PUBLIC_LOCATION_API_URL: import.meta.env.PUBLIC_LOCATION_API_URL,
      PUBLIC_APP_URL: import.meta.env.PUBLIC_APP_URL,
      BASE_URL: import.meta.env.BASE_URL,
    },
    message: "Environment variables loaded successfully",
  };

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}
