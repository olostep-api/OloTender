import { NextResponse } from "next/server";
import { createSchedule, deleteSchedule } from "@/lib/schedule";
import fs from "fs/promises";
import path from "path";
import { z } from "zod";

const schema = z.object({
  action: z.enum(["create", "delete"]),
  scheduleId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, scheduleId } = schema.parse(body);

    const profilePath = path.join(process.cwd(), "data", "profile.json");

    if (action === "create") {
      let profile: any = {};
      try {
        const data = await fs.readFile(profilePath, "utf-8");
        profile = JSON.parse(data);
      } catch (e) {
        return NextResponse.json(
          { error: "Must save profile first" },
          { status: 400 },
        );
      }

      const id = await createSchedule(profile.email); // using email or random ID

      // Update profile with schedule ID
      profile.scheduleId = id;
      await fs.writeFile(profilePath, JSON.stringify(profile, null, 2));

      return NextResponse.json({ success: true, scheduleId: id });
    }

    if (action === "delete" && scheduleId) {
      await deleteSchedule(scheduleId);

      try {
        const data = await fs.readFile(profilePath, "utf-8");
        const profile = JSON.parse(data);
        delete profile.scheduleId;
        await fs.writeFile(profilePath, JSON.stringify(profile, null, 2));
      } catch (e) {}

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
