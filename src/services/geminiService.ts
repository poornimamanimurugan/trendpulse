import { GoogleGenAI, Type } from "@google/genai";
import { TrendingTopic, ContentStrategy, Platform, GeneratedPost, CustomTopic } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.warn("VITE_GEMINI_API_KEY is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export async function fetchTrendingTopics(): Promise<TrendingTopic[]> {
  try {
    // Step 1: Use Google Search grounding to get live trending content (no JSON mode - they conflict)
    const searchResponse = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: `Search for the top 5 trending topics RIGHT NOW in technology, AI, business, and lifestyle. 
      Return ONLY a valid JSON array with no markdown, no code blocks, no extra text. 
      Format exactly like this:
      [{"title":"...","summary":"...","category":"Technology"},{"title":"...","summary":"...","category":"Business"}]
      Categories must be one of: Technology, Business, Lifestyle, AI, Finance.`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const text = searchResponse.text;
    if (!text) return [];

    // Extract JSON from the response (model may include extra text)
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("Could not find JSON array in response:", text);
      return getFallbackTrends();
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.map((item: any, index: number) => ({
      ...item,
      id: `trend-${index}-${Date.now()}`,
      timestamp: new Date().toISOString()
    }));
  } catch (error) {
    console.error("Error fetching trends:", error);
    return getFallbackTrends();
  }
}

function getFallbackTrends(): TrendingTopic[] {
  return [
    { id: `fb-0-${Date.now()}`, title: "AI Agents Reshaping Work", summary: "Autonomous AI agents are transforming how teams operate, automating complex multi-step tasks across industries.", category: "AI", timestamp: new Date().toISOString() },
    { id: `fb-1-${Date.now()}`, title: "Global Markets Surge on Rate Cut Hopes", summary: "Equity markets rally worldwide as investors anticipate central bank rate cuts in H2 2025.", category: "Finance", timestamp: new Date().toISOString() },
    { id: `fb-2-${Date.now()}`, title: "Apple Intelligence Expands Features", summary: "Apple rolls out new on-device AI capabilities to iPhone 16 and Mac users globally.", category: "Technology", timestamp: new Date().toISOString() },
    { id: `fb-3-${Date.now()}`, title: "Remote Work Policies Evolving", summary: "Major corporations are redefining hybrid work standards as employee demands shift again in 2025.", category: "Business", timestamp: new Date().toISOString() },
    { id: `fb-4-${Date.now()}`, title: "Wellness Tech Boom Continues", summary: "Wearables, sleep trackers, and mental health apps see record adoption as consumers prioritize wellbeing.", category: "Lifestyle", timestamp: new Date().toISOString() },
  ];
}

export async function generateContentStrategy(topic: TrendingTopic): Promise<ContentStrategy> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: `Create a social media content strategy for the following trending topic:
      Title: ${topic.title}
      Summary: ${topic.summary}
      Category: ${topic.category}

      Generate optimized posts for LinkedIn, Twitter, and Instagram.
      For LinkedIn: Professional, insightful, and engaging.
      For Twitter: Concise, punchy, and trending.
      For Instagram: Visual-focused, lifestyle-oriented, and aesthetic.
      
      Also provide a detailed image generation prompt for EACH platform's post. 
      Return ONLY a valid JSON array, no markdown, no code blocks.
      Format: [{"platform":"linkedin","content":"...","hashtags":["tag1"],"imagePrompt":"..."},...]`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              platform: { type: Type.STRING, enum: ["linkedin", "twitter", "instagram"] },
              content: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
              imagePrompt: { type: Type.STRING }
            },
            required: ["platform", "content", "hashtags", "imagePrompt"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini API");

    let posts: GeneratedPost[];
    try {
      posts = JSON.parse(text);
    } catch {
      // Try extracting JSON array from response text
      const match = text.match(/\[[\s\S]*\]/);
      if (!match) throw new Error("Could not parse strategy response as JSON");
      posts = JSON.parse(match[0]);
    }
    
    return { topic, posts };
  } catch (error: any) {
    console.error("Error generating strategy:", error);
    throw new Error(error?.message || "Strategy generation failed");
  }
}

export async function generateCustomStrategy(custom: CustomTopic): Promise<ContentStrategy> {
  // Simulating local generation to avoid API calls (and 429 errors) per user request
  return new Promise((resolve) => {
    setTimeout(() => {
      const posts: GeneratedPost[] = [
        {
          platform: "linkedin",
          content: `${custom.includeEmojis ? '🚀 ' : ''}${custom.title}\n\n${custom.summary}\n\nGoal: ${custom.goal}\n\n#${custom.tone.toLowerCase()} #success #growth`,
          hashtags: [custom.tone.toLowerCase(), "success", "growth"],
          imagePrompt: `Professional office setting, ${custom.tone} atmosphere, representing ${custom.title}`
        },
        {
          platform: "twitter",
          content: `${custom.title}: ${custom.summary.slice(0, 100)}... ${custom.includeEmojis ? '🔥' : ''}\n\n#${custom.tone.toLowerCase()} #trending`,
          hashtags: [custom.tone.toLowerCase(), "trending"],
          imagePrompt: `Bold graphic, ${custom.tone} style, for ${custom.title}`
        },
        {
          platform: "instagram",
          content: `${custom.includeEmojis ? '✨ ' : ''}${custom.summary}\n\n.\n.\n.\n#${custom.tone.toLowerCase()} #lifestyle #vibes`,
          hashtags: [custom.tone.toLowerCase(), "lifestyle", "vibes"],
          imagePrompt: `Aesthetic lifestyle shot, ${custom.tone} mood, visual for ${custom.title}`
        }
      ];
      resolve({ topic: custom, posts });
    }, 1000);
  });
}

export async function generatePostImage(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-3.0-generate-002',
      prompt: `High-quality, aesthetic social media image: ${prompt}`,
      config: {
        numberOfImages: 1,
        aspectRatio: "1:1",
        outputMimeType: "image/png",
      },
    });

    const image = response.generatedImages?.[0];
    if (image?.image?.imageBytes) {
      return `data:image/png;base64,${image.image.imageBytes}`;
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    return "https://picsum.photos/seed/trendpulse/800/800";
  }
}
