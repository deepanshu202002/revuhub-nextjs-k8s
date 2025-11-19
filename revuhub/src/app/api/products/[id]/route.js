import { NextResponse } from "next/server";
import connectDB from "../../../../lib/dbConnect";
import Product from "../../../../models/productModel";

export const runtime = "nodejs"; // Mongoose needs Node.js runtime

export async function GET(req, context) {
  // ✅ In Next.js 16, params is a Promise — unwrap it first
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json(
      { message: "Missing product ID" },
      { status: 400 }
    );
  }

  try {
    await connectDB();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("❌ Error fetching product:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
