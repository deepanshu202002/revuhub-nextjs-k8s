// src/app/api/reviews/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../lib/authOptions";
import connectDB from "../../../lib/dbConnect";
import Review from "../../../models/reviewModel";

export const runtime = "nodejs";

export async function POST(req) {
  await connectDB();

  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { productId, text, imageUrls = [] } = await req.json();

  try {
    // 1️⃣ Send review to FastAPI toxicity analyzer

    const aiRes = await fetch(
      `http://ai-service.revuhub.svc.cluster.local:8000/analyze`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      }
    );

    const aiData = await aiRes.json();

    // 2️⃣ If AI marks toxic → Save review as "declined"
    if (aiData.status === "rejected") {
      const declinedReview = await Review.create({
        user: session.user._id,
        product: productId,
        text,
        imageUrls,
        status: "declined",
        reason: aiData.reason || "Rejected for toxic content",
      });

      return NextResponse.json(
        {
          message: "Your review contains harmful language and was declined.",
          review: declinedReview,
        },
        { status: 200 } // ✅ We still return success (not 400)
      );
    }

    // 3️⃣ Otherwise, approve and save
    const approvedReview = await Review.create({
      user: session.user._id,
      product: productId,
      text,
      imageUrls,
      status: "approved",
      reason: null,
    });

    return NextResponse.json(approvedReview);
  } catch (err) {
    console.error("❌ Review creation failed:", err);
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}

export async function GET(req) {
  await connectDB();

  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  const filter = { status: "approved" };
  if (productId) filter.product = productId;

  // Show all reviews (admin can see declined too)
  const reviews = await Review.find(filter)
    .sort({ createdAt: -1 })
    .populate("user", "name picture")
    .populate("product");

  return NextResponse.json(reviews);
}
