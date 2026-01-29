import vision from "@google-cloud/vision";

const client = new vision.ImageAnnotatorClient();

export const extractTextFromImage = async (input: {
  filePath?: string;
  buffer?: Buffer;
}) => {
  const [result] = input.buffer
    ? await client.textDetection({ image: { content: input.buffer } })
    : await client.textDetection(input.filePath as string);
  const detections = result.textAnnotations ?? [];
  return detections.map((item) => item.description).join(" ");
};

export const parseNumbers = (text: string) => {
  const numbers = text
    .replace(/[^0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((value) => Number(value))
    .filter((value) => !Number.isNaN(value));

  return numbers;
};
