import { NextResponse } from "next/server";
import { z } from "zod";
import { extractWithOpenRouter } from "@/lib/extraction";
import { imageUrlSizeError } from "@/lib/image-size";
import {
  inferRoadmapStageFromText,
  isRoadmapStageId,
  type RoadmapStageId
} from "@/lib/roadmap/catalog";

const requestSchema = z.object({
  text: z.string().optional().default(""),
  imageUrl: z.string().optional(),
  hintStageId: z.string().optional(),
  municipality: z.string().optional()
});

export async function POST(request: Request) {
  let body: z.infer<typeof requestSchema>;
  try {
    body = requestSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "リクエスト形式が正しくありません" }, { status: 400 });
  }

  const sizeError = imageUrlSizeError(body.imageUrl);
  if (sizeError) {
    return NextResponse.json({ error: sizeError.error }, { status: sizeError.status });
  }

  if (!body.text.trim() && !body.imageUrl) {
    return NextResponse.json(
      { error: "画像またはお便りテキストを入力してください" },
      { status: 400 }
    );
  }

  const fallbackStageId: RoadmapStageId = isRoadmapStageId(body.hintStageId)
    ? body.hintStageId
    : "age_0";

  const contextLines = [body.municipality ? `地域: ${body.municipality}` : "", body.text.trim()]
    .filter(Boolean)
    .join("\n");

  const result = await extractWithOpenRouter({
    text: contextLines || undefined,
    imageUrl: body.imageUrl
  });

  const combinedText = [
    result.summary,
    result.extractedText || "",
    body.text,
    ...result.tasks.map((t) => `${t.title} ${t.notes}`)
  ].join(" ");

  const inferredStageId = inferRoadmapStageFromText(combinedText, fallbackStageId);

  return NextResponse.json({
    summary: result.summary,
    extractedText: result.extractedText || body.text,
    inferredStageId,
    tasks: result.tasks.map((t) => ({
      ...t,
      stageId: inferRoadmapStageFromText(`${t.title} ${t.notes}`, inferredStageId)
    }))
  });
}
