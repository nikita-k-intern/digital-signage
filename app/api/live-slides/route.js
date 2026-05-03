import { connectDB } from "@/lib/mongodb";
import Slide from "@/models/Slide";

export async function GET() {
  await connectDB();
  const now = new Date();
  const slides = await Slide.find({
    status: "live",
    $or: [
      { validUntil: { $exists: false } },
      { validUntil: null },
      { validUntil: { $gt: now } }
    ]
  }).sort({ publishedAt: -1 });
  return Response.json(slides);
}