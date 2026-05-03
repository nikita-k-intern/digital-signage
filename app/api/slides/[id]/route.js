import { connectDB } from "@/lib/mongodb";
import Slide from "@/models/Slide";
import { Types } from "mongoose";

export async function GET(request, { params }) {
  await connectDB();
  const { id } = await params;

  // Guard: if id is not a valid MongoDB ObjectId, skip this route
  if (!Types.ObjectId.isValid(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const slide = await Slide.findById(id);
  if (!slide) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json(slide);
}

export async function PUT(request, { params }) {
  await connectDB();
  const { id } = await params;

  if (!Types.ObjectId.isValid(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const updated = await Slide.findByIdAndUpdate(id, body, { new: true });
  if (!updated) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  return Response.json(updated);
}

export async function DELETE(request, { params }) {
  await connectDB();
  const { id } = await params;

  if (!Types.ObjectId.isValid(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  await Slide.findByIdAndDelete(id);
  return Response.json({ message: "Deleted successfully" });
}