import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/dbConnect";
import Review from "../../../../../models/reviewModel";

export async function POST(req) {
  const { id } = await req.json();
  await connectDB();
  await Review.findByIdAndUpdate(id, { status: "approved" });
  return NextResponse.json({ success: true });
}
