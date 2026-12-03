
import { NextResponse } from "next/server";

function extractAnswer(result: any): string {
  // New Interactions API response format
  if (typeof result?.output_text === "string" && result.output_text.trim()) {
    return result.output_text.trim();
  }

  // Read model output from steps
  const steps = result?.steps || [];

  const stepTexts = steps
    .filter((step: any) => step.type === "model_output")
    .flatMap((step: any) => step.content || [])
    .filter((part: any) => part.type === "text" && typeof part.text === "string")
    .map((part: any) => part.text);

  if (stepTexts.length) {
    return stepTexts.join("\n").trim();
  }

  // Compatibility with other response formats
  const outputs = result?.outputs || result?.output || [];

  if (Array.isArray(outputs)) {
    const outputTexts = outputs
      .filter((item: any) => item.type === "text")
      .map((item: any) => item.text || "");

    if (outputTexts.length) {
      return outputTexts.join("\n").trim();
    }
  }

  return "";
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Check your .env.local file." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const {
      question,
      business,
      products,
      promotions,
      enquiries,
    } = body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    const businessContext = {
      business: business || {},
      products: products || [],
      promotions: promotions || [],
      enquiries: enquiries || [],
    };

    const prompt = `
You are LocalLift AI, a friendly and practical business assistant
for small local businesses and street vendors.

BUSINESS DATA:
${JSON.stringify(businessContext, null, 2)}

USER QUESTION:
${question.trim()}

INSTRUCTIONS:
1. Give practical, clear and actionable advice.
2. Keep explanations beginner-friendly.
3. Use the actual business information provided.
4. Never invent sales, revenue, customers, profits or statistics.
5. If information is missing, clearly say so.
6. Suggest affordable ideas suitable for small local businesses.
7. Use headings and bullet points when useful.
8. Avoid unnecessarily long answers.
9. Focus on solutions the owner can implement.
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          model: "gemini-3.5-flash-lite",
          input: prompt,
          store: false,
          generation_config: {
            temperature: 0.7,
            max_output_tokens: 1500,
          },
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", result);

      return NextResponse.json(
        {
          error:
            result?.error?.message ||
            `Gemini request failed with status ${response.status}.`,
        },
        { status: 502 }
      );
    }

    const answer = extractAnswer(result);

    if (!answer) {
      console.error(
        "Gemini returned no readable text. Response details:",
        JSON.stringify(result, null, 2)
      );

      return NextResponse.json(
        {
          error: `Gemini returned no text. Response status: ${
            result?.status || "unknown"
          }. Check the VS Code terminal for response details.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer });

  } catch (error) {
    console.error("LocalLift AI error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong in LocalLift AI.",
      },
      { status: 500 }
    );
  }
}
