import { NextResponse } from "next/server";
import { runPipeline } from "@/lib/pipeline";
import fs from "fs/promises";
import path from "path";

export async function POST() {
  try {
    const profilePath = path.join(process.cwd(), "data", "profile.json");
    const data = await fs.readFile(profilePath, "utf-8");
    const profile = JSON.parse(data);

    const result = await runPipeline(
      profile.trade,
      profile.location,
      profile.size,
      profile.email,
      profile.description,
    );

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Scrape failed" },
      { status: 500 },
    );
  }
}
