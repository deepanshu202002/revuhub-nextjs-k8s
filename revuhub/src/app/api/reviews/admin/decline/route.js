import Review from "../../../../../models/reviewModel";
import connectDB from "../../../../../lib/dbConnect";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { id } = await req.json();
  await connectDB();
  await Review.findByIdAndUpdate(id, { status: "declined" });
  return NextResponse.json({ success: true });
}
