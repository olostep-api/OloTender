import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";

const profileSchema = z.object({
  trade: z.string().min(1),
  location: z.string().min(1),
  size: z.enum(["small", "medium", "large"]),
  email: z.string().email(),
  scheduleId: z.string().optional(),
  description: z.string().max(400).optional(),
});

const dataDir = path.join(process.cwd(), "data");
const profilePath = path.join(dataDir, "profile.json");

export async function GET() {
  try {
    const data = await fs.readFile(profilePath, "utf-8");
    return NextResponse.json(JSON.parse(data));
  } catch (err) {
    return NextResponse.json({ error: "No profile found" }, { status: 404 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const normalizedBody = {
      ...body,
      description:
        typeof body.description === "string"
          ? body.description.trim().slice(0, 400) || undefined
          : undefined,
    };
    const parsed = profileSchema.parse(normalizedBody);

    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(profilePath, JSON.stringify(parsed, null, 2));

    return NextResponse.json({ success: true, profile: parsed });
  } catch (err) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }
}
