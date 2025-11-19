import { NextResponse } from "next/server";
import connectDB from "../../../lib/dbConnect";
import Product from "../../../models/productModel";
import User from "../../../models/userModel";

export const runtime = "nodejs"; // ✅ Prevent params hydration issues in Next 16

export async function GET(req) {
  await connectDB();

  // ✅ Extract query params
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");

  // ✅ Build filter object
  const filter = {};
  if (category && category !== "null" && category !== "undefined") {
    filter.category = category;
  }
  if (q && q.trim() !== "") {
    filter.name = { $regex: q, $options: "i" }; // case-insensitive search
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  return NextResponse.json(products);
}

export async function POST(req) {
  await connectDB();

  // If later you secure admin-only:
  // const session = await getServerSession(authOptions);
  // if (!session || session.user.role !== "admin") {
  //   return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  // }

  const body = await req.json();
  const product = await Product.create(body);
  return NextResponse.json(product);
}
