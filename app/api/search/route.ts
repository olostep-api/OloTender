import { NextResponse } from "next/server";
import { generateEmbedding } from "@/lib/openai";
import { searchTenders, getAllTenders } from "@/lib/qdrant";
import { z } from "zod";

const schema = z.object({
  query: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    // Check if empty collection
    try {
      const initialCheck = await getAllTenders(1);
      if (!initialCheck.points || initialCheck.points.length === 0) {
        return NextResponse.json(
          {
            error: "no_data",
            message:
              "No tenders indexed yet. Go to dashboard and run a scrape first.",
          },
          { status: 404 },
        );
      }
    } catch (e) {
      return NextResponse.json(
        { error: "no_data", message: "Database not initialized." },
        { status: 404 },
      );
    }

    const body = await req.json();
    const { query } = schema.parse(body);

    const vector = await generateEmbedding(query);
    const results = await searchTenders(vector, 10);

    const tenders = results.map((r) => ({
      id: r.id,
      ...(r.payload as any),
      search_score: r.score,
    }));

    return NextResponse.json({ results: tenders });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
