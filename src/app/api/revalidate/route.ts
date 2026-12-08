import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  const expected = process.env.SANITY_REVALIDATE_SECRET;

  if (expected && secret !== expected) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  revalidateTag("portfolio", { expire: 0 });
  revalidateTag("projects", { expire: 0 });
  revalidateTag("highlights", { expire: 0 });
  revalidateTag("profile", { expire: 0 });

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
