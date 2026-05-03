import { connectDB } from "@/lib/mongodb";
import Slide from "@/models/Slide";

export async function GET() {
  await connectDB();
  const slides = await Slide.find().sort({ createdAt: -1 });
  return Response.json(slides);
}

export async function POST(req) {
  await connectDB();
  const body = await req.json();
  const slide = await Slide.create(body);
  return Response.json(slide, { status: 201 });
}