import { NextResponse } from "next/server";
import connectDB from "../../../../lib/dbConnect";
import User from "../../../../models/userModel";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/authOptions";

export const runtime = "nodejs";

// GET → Return logged in user profile
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const user = await User.findById(session.user._id).lean();
  return NextResponse.json(user);
}

// PUT → Update name & profile picture
export async function PUT(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?._id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();

  const user = await User.findByIdAndUpdate(
    session.user._id,
    { name: body.name, picture: body.picture },
    { new: true }
  );

  return NextResponse.json(user);
}
