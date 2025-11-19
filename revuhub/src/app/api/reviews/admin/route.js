import { NextResponse } from "next/server";
import connectDB from "../../../../lib/dbConnect";
import Review from "../../../../models/reviewModel";
export const runtime = "nodejs";

export async function GET() {
  await connectDB();
  const reviews = await Review.find().populate("user", "name picture");
  return NextResponse.json(reviews);
}
