import { NextResponse } from "next/server";
import { getAllTenders } from "@/lib/qdrant";
import { exportToCsv } from "@/lib/csv";

export async function GET() {
  try {
    const results = await getAllTenders(1000);
    const data = results.points.map((p) => p.payload);
    const csv = exportToCsv(data);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="tenders.csv"',
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
