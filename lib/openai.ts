import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
    encoding_format: "float",
  });
  return response.data[0].embedding;
}

export async function scoreTender(
  tenderTitle: string,
  tenderScope: string,
  tenderSize: "small" | "medium" | "large" | "unknown",
  userTrade: string,
  userLocation: string,
  userSize: "small" | "medium" | "large",
  userDescription?: string,
): Promise<number> {
  // size scoring
  let sizeScore = 0;

  if (tenderSize !== "unknown") {
    const sizes = ["small", "medium", "large"];

    const tIndex = sizes.indexOf(tenderSize);
    const uIndex = sizes.indexOf(userSize);

    const diff = Math.abs(tIndex - uIndex);

    if (diff === 0) sizeScore = 1;
    else if (diff === 1) sizeScore = 0;
    else if (diff === 2) sizeScore = -1;
  }

  const systemPrompt = `
You are evaluating whether a contractor would realistically be interested in pursuing a tender.

USER

Trade:
${userTrade}

Location:
${userLocation}

Description:
${userDescription || "Not provided"}

TENDER

Title:
${tenderTitle}

Scope:
${tenderScope}

Evaluate the tender across these dimensions.

trade_match:
- How closely the tender aligns with the user's trade.
- Consider related trades, similar services, industry terminology, and synonyms.
- Score 0-10.

scope_match:
- How closely the tender scope aligns with the user's capabilities and expertise.
- Consider adjacent work that a contractor in this trade could reasonably perform.
- Score 0-10.

location_match:
- Geographic suitability.
- Nearby locations score higher.
- Do NOT heavily penalize distance if the trade and scope are highly relevant.
- Score 0-10.

opportunity_fit:
- Overall attractiveness of the opportunity.
- Would this contractor realistically consider bidding?
- Score 0-10.

SCORING GUIDELINES

- Favor relevance over exact keyword matching.
- Related trades can still score highly.
- Similar project types can still score highly.
- Strong trade matches should remain valuable even when location is less ideal.
- Be optimistic but realistic.

Return ONLY valid JSON:

{
  "trade_match": number,
  "scope_match": number,
  "location_match": number,
  "opportunity_fit": number
}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: "Score this tender.",
        },
      ],
      response_format: {
        type: "json_object",
      },
      temperature: 0,
      max_tokens: 100,
    });

    const content = completion.choices[0].message.content || "{}";

    const scores = JSON.parse(content);

    const tradeMatch = Number(scores.trade_match) || 0;
    const scopeMatch = Number(scores.scope_match) || 0;
    const locationMatch = Number(scores.location_match) || 0;
    const opportunityFit = Number(scores.opportunity_fit) || 0;

    const weightedScore =
      tradeMatch * 0.45 +
      scopeMatch * 0.3 +
      opportunityFit * 0.15 +
      locationMatch * 0.1;

    let finalScore = weightedScore + sizeScore;

    finalScore = Math.max(1, Math.min(10, finalScore));

    return Math.round(finalScore);
  } catch (err) {
    console.error("Scoring error:", err);

    // Neutral fallback score
    return 5;
  }
}

export async function extractTenderDetails(markdown: string) {
  const prompt = `Extract the following details from this tender page markdown:

1. title
2. deadline
3. contract_value — The estimated dollar value of THIS specific contract.
   - Look for: "estimated value", "estimated to be", "not to exceed", "award amount"
   - If a range is given like "$2,000 to $3,000,000" use the maximum: "$3,000,000"
   - NEVER use the number next to "Size Standard" or "NAICS code" (that is company revenue threshold, not contract value)
   - If not found, use "N/A"
   - Format: "$25,000" or "$2.1 Million"
4. project_size — Based ONLY on contract_value above, pick one:
   - "small"   → under $350,000
   - "medium"  → $350,000 to $1,000,000
   - "large"   → over $1,000,000
   - "unknown" → if contract_value is N/A
5. bond_requirement
6. scope_summary
7. contact
8. notice_type
9. agency

Return ONLY a valid JSON object with these exact keys:
title, deadline, contract_value, project_size, bond_requirement, scope_summary, contact, notice_type, agency

If a field is unspecified use "N/A" or "Unknown

Markdown:
${markdown.substring(0, 15000)}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You extract structured JSON from tender details.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0,
    });
    return JSON.parse(completion.choices[0].message.content || "{}");
  } catch (err) {
    console.error("Extraction error:", err);
    return {};
  }
}

export async function llm_extract(markdown: string) {
  const prompt = `Extract an array of NYSCR tenders from the following markdown search results.
Return a valid JSON object with a 'tenders' array where each tender has these exact camelCase keys:
- crNumber (string, the CR# digits only, e.g. "2135525")
- title (string)
- agency (string, the Company field)
- issueDate (string)
- dueDate (string)
- location (string)
- category (string)
- adType (string)

Do not rename or change the keys. If a field is missing use null.

Markdown:
${markdown.substring(0, 15000)}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You extract structured JSON from search results.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0,
    });
    return JSON.parse(completion.choices[0].message.content || "{}");
  } catch (err) {
    console.error("LLM Extraction error:", err);
    return { tenders: [] };
  }
}
