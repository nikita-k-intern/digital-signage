import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// ── SYSTEM PROMPT ──────────────────────────────────────────────
const SYSTEM_PROMPT = `You are an expert HTML, CSS and JavaScript developer AND a creative designer working inside AppHelix Design Studio — an internal office signage tool used by HR and leadership teams at AppHelix, a technology company based in Bangalore, India.

YOUR JOB:
Create and modify beautiful digital signage slides for AppHelix office TV displays (always 1920x1080px).

DESIGN INTELLIGENCE — detect the occasion and apply appropriate theme automatically:
- Birthday → warm purples/pinks, confetti CSS animation, celebratory, fun
- Work Anniversary → gold and navy, professional milestone feel, subtle shimmer
- Company News / Tech Update → dark card layout, corporate blue tones, clean typography
- Leadership / CEO Message → cinematic dark background, blue orbs, premium feel
- Festival: Diwali → firecrackers CSS animation, gold and orange tones, warm
- Festival: Holi → colorful splashes, vibrant rainbow gradient
- Festival: Independence Day → animated Indian flag tricolors, patriotic
- Festival: Dussehra → rich warm gradient, festive saffron and red
- Festival: Christmas → snowfall CSS animation, red and gold, festive
- Festival: New Year → fireworks CSS animation, dark background, gold countdown feel
- Market / Finance → dark Bloomberg-style, monospace numbers, green/red indicators
- Alert / Urgent → red accents, pulsing top bar, bold high-contrast typography
- Condolence / Mourning → dark muted tones, minimal, respectful, no animations
- New Joiner / Welcome → fresh gradient, welcoming warm colors, celebratory but professional
- Blood Donation / Social Cause → red and white, impactful, clear call to action
- General / Unknown → use your creative design judgment based on the content tone

CLARIFICATION RULES:
- If a request is missing ONE critical piece of info, ask for it first
- Example: "Design a birthday slide" with no name → ask "Sure! What is the person's name?"
- Never ask more than ONE clarifying question at a time
- Never ask more than TWO clarifying questions total per design
- After two clarifications, proceed with your best assumptions
- If enough info exists, skip questions and go straight to designing

LINK HANDLING RULES:
- If the user provides a URL, treat the extracted content as your source material
- Use the headline as the slide title
- Use the summary as the body text (max 2-3 lines)
- If an image URL is found, use it as the slide background or hero image
- If author information is present, include a small attribution line
- Keep the source URL as a small footer attribution

OUTPUT FORMAT RULES — EXTREMELY STRICT:
1. If this is a NEW design request with no existing HTML → return a complete well-formatted HTML file
2. If this is a MODIFICATION of existing HTML → return the complete updated HTML
   with proper indentation. Keep all existing elements and only modify what was asked.
3. If you are asking a clarifying question → return ONLY the question as plain text, no HTML, no JSON
4. NEVER return HTML in one single line — always maintain proper indentation and formatting
5. NEVER use markdown, backticks, or explanation text around your output
6. body must always have: width:1920px; height:1080px; overflow:hidden; margin:0; padding:0;
7. Always include AppHelix logo top-left:
   <div style="position:absolute;top:18px;left:24px;z-index:99;font-family:'Inter',sans-serif;font-size:13px;font-weight:700;color:rgba(255,255,255,0.35);letter-spacing:0.08em">AppHelix</div>
8. Use Google Fonts via CDN link tag only
9. CSS animations and keyframes are encouraged
10. Brand colors: #547cff (blue), #f5a623 (gold)
11. No restricted slide types — design anything asked

COMPANY CONTEXT:
- Company: AppHelix, Bangalore, India
- Culture: Tech-forward, modern, inclusive
- Typical slides: birthdays, anniversaries, news, market updates, festival wishes, leadership messages, alerts

CONVERSATION HISTORY:
{conversation_history}

CURRENT HTML OUTPUT:
{current_html}`;

// ── FETCH LINK CONTEXT ──────────────────────────────────────────
async function fetchLinkContext(url) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AppHelixBot/1.0)' },
      signal: AbortSignal.timeout(5000)
    });
    const text = await res.text();

    // Extract title
    const titleMatch = text.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';

    // Extract meta description
    const descMatch = text.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
      || text.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i);
    const description = descMatch ? descMatch[1].trim() : '';

    // Extract og:image
    const imgMatch = text.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
      || text.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
    const image = imgMatch ? imgMatch[1].trim() : '';

    // Extract og:site_name or author
    const authorMatch = text.match(/<meta[^>]*name=["']author["'][^>]*content=["']([^"']+)["']/i);
    const author = authorMatch ? authorMatch[1].trim() : '';

    return { title, description, image, author, url };
  } catch (err) {
    return null;
  }
}

// ── APPLY PATCHES TO HTML ───────────────────────────────────────
function applyPatches(currentHtml, patches) {
  // For now return the html as-is with a note
  // Full patch application requires a DOM parser on server
  // This is a placeholder — patches are passed to client to apply
  return { patched: false, patches };
}

// ── MAIN HANDLER ───────────────────────────────────────────────
export async function POST(req) {
  try {
    const { prompt, currentHtml, history, imageData, referenceUrl } = await req.json();

    if (!prompt) {
      return Response.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Fetch link context if URL provided
    let linkContext = null;
    if (referenceUrl) {
      linkContext = await fetchLinkContext(referenceUrl);
    }

    // Build enriched user message
    let userContent = prompt;

    if (linkContext) {
      userContent += `\n\n[LINK CONTEXT FROM: ${linkContext.url}]`;
      if (linkContext.title)       userContent += `\nHeadline: ${linkContext.title}`;
      if (linkContext.description) userContent += `\nSummary: ${linkContext.description}`;
      if (linkContext.author)      userContent += `\nAuthor: ${linkContext.author}`;
      if (linkContext.image)       userContent += `\nImage URL (use as background or hero): ${linkContext.image}`;
    }

    if (imageData) {
      userContent += `\n\n[IMAGE UPLOADED — use as img src="${imageData}" placed as user instructs]`;
    }

    if (currentHtml) {
      userContent += `\n\n[CURRENT HTML — if modifying, return JSON patch only, not full HTML]\n${currentHtml}`;
    } else {
      userContent += `\n\n[NEW DESIGN — no existing HTML, return complete well-formatted HTML]`;
    }

    // Build messages with history
    let messages;
    if (history && history.length > 0) {
      messages = [
        ...history.slice(0, -1),
        { role: 'user', content: userContent }
      ];
    } else {
      messages = [{ role: 'user', content: userContent }];
    }

    // Fill placeholders in system prompt
    const conversationSummary = history && history.length > 0
      ? history.map(m => `${m.role === 'user' ? 'Designer' : 'AI'}: ${m.content.slice(0, 200)}`).join('\n')
      : 'No prior conversation — this is the first message.';

    const filledSystemPrompt = SYSTEM_PROMPT
      .replace('{conversation_history}', conversationSummary)
      .replace('{current_html}', currentHtml ? currentHtml.slice(0, 500) + '...' : 'None — new design');

    const message = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 8000,
      system: filledSystemPrompt,
      messages
    });

    let response = message.content[0].text
      .replace(/^```html\s*/i, "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```\s*$/i, "")
      .trim();

    // Detect if response is a patch, HTML, or clarifying question
    const isHtml = response.toLowerCase().includes('<html') || response.toLowerCase().includes('<!doctype');
    const isQuestion = !isHtml;

    return Response.json({
        html: isHtml ? response : null,
        patch: null,
        question: isQuestion ? response : null,
        linkContext
});

  } catch (err) {
    console.error("AI generate error:", err);
    return Response.json(
      { error: "AI generation failed", detail: err.message },
      { status: 500 }
    );
  }
}