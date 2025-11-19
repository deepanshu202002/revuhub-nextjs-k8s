import { NextResponse } from "next/server";
import connectDB from "../../../../lib/dbConnect";
import Review from "../../../../models/reviewModel";
import Product from "../../../../models/productModel";
import User from "../../../../models/userModel";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/authOptions";

export const runtime = "nodejs"; // Prevent params hydration issues in Next 16

// GET /api/reviews/me
export async function GET() {
  try {
    // ✅ Check Authentication (from NextAuth session)
    const session = await getServerSession(authOptions);

    if (!session?.user?._id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // ✅ Connect to MongoDB
    await connectDB();

    // ✅ Fetch logged-in user's reviews
    const reviews = await Review.find({ user: session.user._id })
      .populate("product") // include product details
      .populate("user", "name picture"); // include user details

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("❌ Error fetching user reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
