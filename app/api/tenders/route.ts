import { NextResponse } from "next/server";
import { getAllTenders } from "@/lib/qdrant";
import { CONSTANTS } from "@/config/constants";
import { runPipeline } from "@/lib/pipeline";
import fs from "fs/promises";
import path from "path";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter");

    const results = await getAllTenders(100); // Bumped to 100 to ensure we get enough
    let tenders = results.points.map((p) => ({
      id: p.id,
      ...(p.payload as any),
    }));

    if (filter === "saved") {
      tenders = tenders.filter((t) => t.saved === true);
    }

    if (tenders.length === 0) {
      return NextResponse.json({ tenders: [], stale: false });
    }

    // Check if stale
    const sorted = [...tenders].sort(
      (a, b) =>
        new Date(b.scraped_at).getTime() - new Date(a.scraped_at).getTime(),
    );
    const newest = sorted[0];
    const age = Date.now() - new Date(newest.scraped_at).getTime();

    let stale = false;
    if (age > CONSTANTS.STALE_DURATION_MS) {
      stale = true;
      // Fire background scrape
      setTimeout(async () => {
        try {
          const profilePath = path.join(process.cwd(), "data", "profile.json");
          const data = await fs.readFile(profilePath, "utf-8");
          const p = JSON.parse(data);
          await runPipeline(p.trade, p.location, p.size); // p.email
        } catch (e) {
          console.error("Background scrape error", e);
        }
      }, 0);
    }

    return NextResponse.json({ tenders, stale });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
