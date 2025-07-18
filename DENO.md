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

// Google TTS Service (existing)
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

---

## Azure Speech Service Configuration

Environment Variables:
- AZURE_SPEECH_KEY: Your Azure Speech Service API key
- AZURE_SPEECH_REGION: Your Azure Speech Service region (e.g., "eastus", "westus2")

Azure Speech Assessment Endpoint: @https://readily-azure-speech.deno.dev

```typescript
const AZURE_SPEECH_KEY = Deno.env.get("AZURE_SPEECH_KEY");
const AZURE_SPEECH_REGION = Deno.env.get("AZURE_SPEECH_REGION");

async function checkJwt(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer /i, "");
  if (!token) return false;
  // Optionally: verify token with Appwrite /account endpoint
  return true;
}

Deno.serve(async (req) => {
  if (!(await checkJwt(req))) {
    return new Response(JSON.stringify({ error: "Unauthorized: JWT missing or invalid" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const { audioData, referenceText, languageCode = "en-US" } = await req.json();

    if (!audioData || !referenceText) {
      return new Response(JSON.stringify({
        error: "Missing audioData or referenceText",
        debug: { audioData: !!audioData, referenceText: !!referenceText }
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!AZURE_SPEECH_KEY || !AZURE_SPEECH_REGION) {
      return new Response(JSON.stringify({
        error: "Azure Speech Service not configured",
        debug: { hasKey: !!AZURE_SPEECH_KEY, hasRegion: !!AZURE_SPEECH_REGION }
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Convert base64 audio to binary
    const audioBuffer = Uint8Array.from(atob(audioData), c => c.charCodeAt(0));

    // Detect if it's WAV or M4A (MP4)
    const isWav = (
      audioBuffer[0] === 0x52 &&
      audioBuffer[1] === 0x49 &&
      audioBuffer[2] === 0x46 &&
      audioBuffer[3] === 0x46
    );
    const contentType = isWav ? "audio/wav" : "audio/mp4";

    // Azure endpoint and params
    const endpoint = `https://${AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1`;
    const params = new URLSearchParams({
      language: languageCode,
      format: "detailed"
    });

    const pronunciationAssessmentParams = {
      ReferenceText: referenceText,
      GradingSystem: "HundredMark",
      Dimension: "Comprehensive",
      EnableMiscue: true,
      EnableProsodyAssessment: true,
      EnablePhonemeLevel: true
    };

    // LOG headers for debugging
    const azureHeaders = {
      "Ocp-Apim-Subscription-Key": String(AZURE_SPEECH_KEY),
      "Content-Type": String(contentType),
      "Pronunciation-Assessment": String(JSON.stringify(pronunciationAssessmentParams))
    };
    console.log("Azure request headers", azureHeaders);

    // Make request to Azure
    const azureResponse = await fetch(`${endpoint}?${params}`, {
      method: "POST",
      headers: azureHeaders,
      body: audioBuffer
    });

    if (!azureResponse.ok) {
      const errorText = await azureResponse.text();
      return new Response(JSON.stringify({
        error: "Azure Speech Service error",
        status: azureResponse.status,
        details: errorText
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const azureResult = await azureResponse.json();

    return new Response(JSON.stringify(azureResult), {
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
