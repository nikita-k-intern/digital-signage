import { connectDB } from "@/lib/mongodb";
import Slide from "@/models/Slide";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST() {
  await connectDB();

  const slideTypes = [
    {
      archetype: "birthday",
      priority: "people",
      prompt: "Create a birthday announcement slide for Nikita. Warm purple-blue gradient. Large circular avatar placeholder with initials NK. Bold Happy Birthday text. Confetti animation using CSS. QR code placeholder bottom right labeled Scan to wish on Teams."
    },
    {
      archetype: "milestone",
      priority: "leadership",
      prompt: "Create a company milestone slide. Dark cinematic background with blue orbs. Large stat: 400 Employees · 200 Agents · 2026. CEO quote: Lets set an even bigger target — Aurobindo Nanda. Premium feel."
    },
    {
      archetype: "tech-news",
      priority: "editorial",
      prompt: "Create a tech news slide. Dark card layout. Tag pill saying TECH UPDATE. Headline: Anthropic releases Claude Opus 4.7. Two line summary about AI improvements. QR code placeholder. Source attribution."
    },
    {
      archetype: "anniversary",
      priority: "people",
      prompt: "Create a work anniversary slide for Sweta completing 2 years. Gold and navy color scheme. Celebratory but professional. 2 Years Strong text. Confetti CSS animation. Department badge."
    },
    {
      archetype: "market",
      priority: "editorial",
      prompt: "Create a market data slide. Dark Bloomberg style. Show Gold price up with green arrow, Silver price up with green arrow, Tech stocks volatile with amber warning. Large numbers. Clean grid layout."
    },
    {
      archetype: "editorial",
      priority: "filler",
      prompt: "Create a general company culture slide for AppHelix. Inspiring quote about technology and people. Clean minimal dark design. Subtle animated gradient background. Company logo prominent."
    }
  ];

  const system = `You are an AI design assistant creating HTML signage slides for AppHelix office displays.
STRICT RULES:
1) Return ONLY complete valid HTML. No explanation, no markdown, no backticks.
2) body must have: width:1920px; height:1080px; overflow:hidden; margin:0; padding:0;
3) Use Google Fonts CDN only for fonts
4) Brand colors: #547cff blue, #f5a623 gold
5) Include AppHelix text as a small logo top-left in every slide
6) Make it look like a real professional digital signage display`;

  const results = [];

  for (const slideType of slideTypes) {
    try {
      const message = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        system,
        messages: [{ role: "user", content: slideType.prompt }]
      });

      let html = message.content[0].text
        .replace(/^```html\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      const slide = await Slide.create({
        title: slideType.prompt.split(".")[0],
        archetype: slideType.archetype,
        priority: slideType.priority,
        html,
        status: "draft",
        source: "ai_seeded",
      });

      results.push({ id: slide._id, archetype: slideType.archetype, status: "created" });

    } catch (err) {
      results.push({ archetype: slideType.archetype, status: "failed", error: err.message });
    }
  }

  return Response.json({
    message: `Seeded ${results.filter(r => r.status === "created").length} of ${slideTypes.length} slides`,
    results
  });
}