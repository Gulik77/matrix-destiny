import OpenAI from "openai";
import { z } from "zod";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const responseSchema = z.object({
  summary: z.string(),
  sections: z.array(
    z.object({
      title: z.string(),
      body: z.string(),
    })
  ),
});

export const buildAnalysis = async ({
  type,
  aspects,
  numbers,
  question,
}: {
  type: string;
  aspects: string[];
  numbers: number[];
  question?: string;
}) => {
  const prompt = `
Ты аналитик матрицы судьбы. Дай точный, структурированный разбор на русском.
Тип: ${type}
Аспекты: ${aspects.join(", ")}
Числа матрицы: ${numbers.join(", ")}
Доп. вопрос: ${question || "нет"}

Правила:
1) Отвечай только по выбранным аспектам.
2) Не добавляй эзотерические «воду», пиши по делу.
3) Формат ответа строго JSON:
{
  "summary": "короткая сводка",
  "sections": [{"title":"...", "body":"..."}]
}
`.trim();

  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.4,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = responseSchema.safeParse(JSON.parse(content));
  if (!parsed.success) {
    throw new Error("LLM response parsing failed");
  }
  return parsed.data;
};
