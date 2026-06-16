import { NextResponse } from "next/server";
import { updateTenderMeta } from "@/lib/qdrant";
import { z } from "zod";

const schema = z.object({
  viewed: z.boolean().optional(),
  applied: z.boolean().optional(),
  saved: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const update = schema.parse(body);

    await updateTenderMeta(id, update);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
