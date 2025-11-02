import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  region: import.meta.env.AWS_LOCATION,
  credentials: {
    accessKeyId: import.meta.env.AWS_S3_ACCESS_KEY_ID,
    secretAccessKey: import.meta.env.AWS_S3_SECRET_ACCESS_KEY,
  },
});

async function getXMLFromS3() {
  try {
    const command = new GetObjectCommand({
      Bucket: import.meta.env.AWS_BUCKET_NAME,
      Key: `${import.meta.env.AWS_SITEMAP_FILE_PATH}sitemap-brands-categories.xml`,
    });

    const response = await s3Client.send(command);
    return streamToString(response.Body);
  } catch (error) {
    console.error("Error fetching XML from S3:", error);
    throw error;
  }
}

async function streamToString(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf-8");
}

export async function GET() {
  try {
    // Fetch XML from S3
    const xmlContent = await getXMLFromS3();

    // Return the response with proper headers
    return new Response(xmlContent, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
      },
    });
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return new Response("Error generating sitemap", { status: 500 });
  }
}
