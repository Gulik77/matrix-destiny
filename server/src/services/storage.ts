import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { Readable } from "stream";

const isS3Enabled = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_REGION &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
);

const client = isS3Enabled
  ? new S3Client({
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(process.env.S3_ENDPOINT),
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
      },
    })
  : null;

const streamToBuffer = async (stream: Readable) => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
};

export const storageEnabled = () => Boolean(client);

export const uploadImageToS3 = async ({
  buffer,
  contentType,
  key,
}: {
  buffer: Buffer;
  contentType?: string;
  key: string;
}) => {
  if (!client) {
    throw new Error("S3 is not configured");
  }
  const bucket = process.env.S3_BUCKET as string;
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: process.env.S3_ACL || undefined,
    })
  );

  const baseUrl =
    process.env.S3_PUBLIC_BASE_URL ||
    `https://${bucket}.s3.${process.env.S3_REGION}.amazonaws.com`;
  return `${baseUrl}/${key}`;
};

export const getImageFromS3 = async (key: string) => {
  if (!client) {
    throw new Error("S3 is not configured");
  }
  const bucket = process.env.S3_BUCKET as string;
  const response = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
  if (!response.Body) {
    throw new Error("Image not found in S3");
  }
  return streamToBuffer(response.Body as Readable);
};
