https://readily-azure-stt.deno.dev

const AZURE_KEY = Deno.env.get("AZURE_SPEECH_KEY")!;
const AZURE_REGION = Deno.env.get("AZURE_SPEECH_REGION")!;

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Only POST allowed", { status: 405 });
  }

  const contentType = req.headers.get("content-type") ?? "";
  let audioBuffer: Uint8Array;
  let audioMime: string;
  let language = "en-US"; // default

  if (contentType.startsWith("multipart/form-data")) {
    const form = await req.formData();
    const audio = form.get("audio");
    // Accept language as form field, fallback to en-US
    language = (form.get("language") as string) || "en-US";
    if (!audio || typeof audio === "string") {
      return new Response("Missing audio file", { status: 400 });
    }
    // @ts-ignore
    audioBuffer = new Uint8Array(await audio.arrayBuffer());
    // @ts-ignore
    audioMime = audio.type;
  } else {
    audioBuffer = new Uint8Array(await req.arrayBuffer());
    audioMime = contentType;
    // Language: try to get from query param
    const url = new URL(req.url);
    language = url.searchParams.get("language") || "en-US";
  }

  // Azure STT API
  const azureUrl = `https://${AZURE_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${encodeURIComponent(language)}`;
  const azureRes = await fetch(azureUrl, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": AZURE_KEY,
      "Content-Type": audioMime,
      "Accept": "application/json",
      "Transfer-Encoding": "chunked",
    },
    body: audioBuffer,
  });

  if (!azureRes.ok) {
    return new Response(`Azure STT error: ${await azureRes.text()}`, { status: 500 });
  }
  const result = await azureRes.json();
  return Response.json({ transcript: result.DisplayText ?? "", raw: result });
});



https://readily-google-vision.deno.dev

const GOOGLE_SERVICE_ACCOUNT_JSON = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
const GOOGLE_VISION_URL = "https://vision.googleapis.com/v1/images:annotate";

async function checkJwt(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer /i, "");
  if (!token) return false;
  // Optionally: verify token with Appwrite /account endpoint
  return true;
}

// Helper: Get Google OAuth2 access token from service account
async function getGoogleAccessToken() {
  const creds = JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON);
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: creds.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  };
  
  function base64url(obj: any) {
    return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  
  const encHeader = base64url(header);
  const encPayload = base64url(payload);
  const toSign = `${encHeader}.${encPayload}`;

  // Import key
  const keydata = creds.private_key.replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\n/g, "");
  const raw = Uint8Array.from(atob(keydata), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", raw.buffer, {
    name: "RSASSA-PKCS1-v1_5",
    hash: "SHA-256",
  }, false, ["sign"]);
  
  const sigBuf = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(toSign));
  const signature = btoa(String.fromCharCode(...new Uint8Array(sigBuf)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const jwt = `${toSign}.${signature}`;

  // Exchange JWT for OAuth token
  const resp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = await resp.json();
  return data.access_token;
}

// Helper: Convert image to base64 if it's a URL
async function getImageBase64(imageInput: string): Promise<string> {
  // If it's already base64, return as is
  if (imageInput.startsWith('data:image/') || !imageInput.startsWith('http')) {
    // Remove data URL prefix if present
    return imageInput.replace(/^data:image\/[a-z]+;base64,/, '');
  }
  
  // If it's a URL, fetch and convert to base64
  try {
    const response = await fetch(imageInput);
    const arrayBuffer = await response.arrayBuffer();
    const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
    return base64;
  } catch (error) {
    throw new Error(`Failed to fetch image from URL: ${error.message}`);
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (!(await checkJwt(req))) {
    return new Response(JSON.stringify({ error: "Unauthorized: JWT missing or invalid" }), {
      status: 401,
      headers: { 
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      }
    });
  }

  try {
    const { 
      image, 
      features = [{ type: "TEXT_DETECTION", maxResults: 50 }],
      imageContext = {}
    } = await req.json();

    if (!image) {
      return new Response(JSON.stringify({
        error: "Missing image data",
        debug: { image: !!image }
      }), {
        status: 400,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        }
      });
    }

    // Get Google OAuth2 token
    const accessToken = await getGoogleAccessToken();

    // Convert image to base64 if needed
    const base64Image = await getImageBase64(image);

    // Google Vision API request payload
    const visionBody = {
      requests: [
        {
          image: {
            content: base64Image
          },
          features: features,
          imageContext: imageContext
        }
      ]
    };

    // Call Google Vision API
    const visionResp = await fetch(GOOGLE_VISION_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(visionBody)
    });

    const visionData = await visionResp.json();

    if (!visionResp.ok) {
      return new Response(JSON.stringify({
        error: "Google Vision API error",
        details: visionData,
        debug: { 
          status: visionResp.status, 
          statusText: visionResp.statusText,
          requestBody: visionBody
        }
      }), {
        status: 500,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        }
      });
    }

    // Process and return the results
    const responses = visionData.responses || [];
    const firstResponse = responses[0] || {};
    
    // Extract text annotations
    const textAnnotations = firstResponse.textAnnotations || [];
    const fullTextAnnotation = firstResponse.fullTextAnnotation || {};
    
    // Format the response for easier consumption
    const result = {
      fullText: textAnnotations.length > 0 ? textAnnotations[0].description : "",
      textAnnotations: textAnnotations.map((annotation: any, index: number) => ({
        id: index.toString(),
        text: annotation.description,
        boundingBox: annotation.boundingPoly ? {
          vertices: annotation.boundingPoly.vertices || []
        } : null,
        confidence: annotation.confidence || null
      })),
      pages: fullTextAnnotation.pages || [],
      rawResponse: firstResponse
    };

    return new Response(JSON.stringify(result), {
      headers: { 
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: error?.message ?? String(error),
      debug: error
    }), {
      status: 500,
      headers: { 
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      }
    });
  }
});

https://readily-geminiai.deno.dev

import { GoogleGenerativeAI } from "npm:@google/generative-ai";

// JWT check
async function checkJwt(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer /i, "");
  if (!token) return false;
  // Optionally verify with Appwrite (call /account with token), or just require its presence
  return true;
}

const genAI = new GoogleGenerativeAI(Deno.env.get("GEMINI_API_KEY"));
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash-lite-preview-06-17"
});

Deno.serve(async (req) => {
  if (!(await checkJwt(req))) {
    return new Response(JSON.stringify({ error: "Unauthorized: JWT missing or invalid" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  try {
    const { prompt } = await req.json();
    if (!prompt) {
      return new Response(JSON.stringify({ error: "Missing prompt" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    // Call Gemini API
    const geminiResponse = await model.generateContent([{ text: prompt }]);
    const text = geminiResponse.response?.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response generated.";
    return new Response(JSON.stringify({ reply: text }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
});


https://readily-googletts.deno.dev

const GOOGLE_SERVICE_ACCOUNT_JSON = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
const GOOGLE_TTS_URL = "https://texttospeech.googleapis.com/v1/text:synthesize";

async function checkJwt(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer /i, "");
  if (!token) return false;
  // Optionally: verify token with Appwrite /account endpoint
  return true;
}

// Helper: Get Google OAuth2 access token from service account
async function getGoogleAccessToken() {
  const creds = JSON.parse(GOOGLE_SERVICE_ACCOUNT_JSON);
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: creds.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  };
  function base64url(obj: any) {
    return btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  const encHeader = base64url(header);
  const encPayload = base64url(payload);
  const toSign = `${encHeader}.${encPayload}`;

  // Import key
  const keydata = creds.private_key.replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\n/g, "");
  const raw = Uint8Array.from(atob(keydata), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", raw.buffer, {
    name: "RSASSA-PKCS1-v1_5",
    hash: "SHA-256",
  }, false, ["sign"]);
  const sigBuf = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(toSign));
  const signature = btoa(String.fromCharCode(...new Uint8Array(sigBuf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const jwt = `${toSign}.${signature}`;

  // Exchange JWT for OAuth token
  const resp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = await resp.json();
  return data.access_token;
}

Deno.serve(async (req) => {
  if (!(await checkJwt(req))) {
    return new Response(JSON.stringify({ error: "Unauthorized: JWT missing or invalid" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }
  try {
    const { text, langCode = "en-US", voiceName = "", speakingRate = 1.0 } = await req.json();
    if (!text || !langCode) {
      return new Response(JSON.stringify({
        error: "Missing text or langCode",
        debug: { text, langCode }
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
    // Get Google OAuth2 token
    const accessToken = await getGoogleAccessToken();
    // Google TTS request payload
    const voice: any = { languageCode: langCode };
    if (voiceName) voice.name = voiceName;
    const ttsBody = {
      input: { text },
      voice,
      audioConfig: {
        audioEncoding: "MP3",
        speakingRate
      }
    };
    // Call Google TTS
    const ttsResp = await fetch(GOOGLE_TTS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(ttsBody)
    });
    const ttsData = await ttsResp.json();
    if (!ttsData.audioContent) {
      return new Response(JSON.stringify({
        error: "No audio content",
        details: ttsData,
        debug: { ttsBody, status: ttsResp.status, statusText: ttsResp.statusText }
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }
    // Return base64 audio
    return new Response(JSON.stringify({ audioContent: ttsData.audioContent }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      error: error?.message ?? String(error),
      debug: error
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
});
