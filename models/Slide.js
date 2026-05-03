import mongoose from "mongoose";

const SlideSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  archetype:   { type: String, required: true },
  html:        { type: String, required: true },
  status:      { type: String, default: "draft" },
  priority:    { type: String, default: "people" },
  source:      { type: String, default: "manual" },
  validFrom:   { type: Date },
  validUntil:  { type: Date },
  createdAt:   { type: Date, default: Date.now },
  publishedAt:  { type: Date },
  version:     { type: Number, default: 1 },
  killReason:  { type: String },
});

export default mongoose.models.Slide || mongoose.model("Slide", SlideSchema);