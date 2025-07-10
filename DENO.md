# Google Cloud Vision OCR Deno Function

This function provides OCR (Optical Character Recognition) capabilities using Google Cloud Vision API, deployed at `https://readily-google-vision.deno.dev`.

## Environment Variables Required

Set these environment variables in your Deno Deploy dashboard:

```bash
GOOGLE_SERVICE_ACCOUNT_JSON="{\"type\":\"service_account\",\"project_id\":\"your-project\",\"private_key_id\":\"...\",\"private_key\":\"-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n\",\"client_email\":\"...\",\"client_id\":\"...\",\"auth_uri\":\"https://accounts.google.com/o/oauth2/auth\",\"token_uri\":\"https://oauth2.googleapis.com/token\",\"auth_provider_x509_cert_url\":\"https://www.googleapis.com/oauth2/v1/certs\",\"client_x509_cert_url\":\"...\"}"
```

## Google Cloud Setup

1. **Create a Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one

2. **Enable Cloud Vision API**:
   - Navigate to APIs & Services > Library
   - Search for "Cloud Vision API"
   - Click "Enable"

3. **Create Service Account**:
   - Go to IAM & Admin > Service Accounts
   - Click "Create Service Account"
   - Name: `readily-vision-ocr`
   - Description: `Service account for OCR functionality`
   - Click "Create and Continue"

4. **Assign Roles**:
   - Add role: "Cloud Vision API Service Agent"
   - Click "Continue" and "Done"

5. **Generate Service Account Key**:
   - Click on the created service account
   - Go to "Keys" tab
   - Click "Add Key" > "Create New Key"
   - Choose "JSON" format
   - Download the JSON file

6. **Set Environment Variable**:
   - Copy the entire JSON content
   - Minify it (remove spaces/newlines)
   - Set as `GOOGLE_SERVICE_ACCOUNT_JSON` in Deno Deploy

## Full Deno Function Code

```typescript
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
```

## API Usage

### Request Format

```typescript
POST https://readily-google-vision.deno.dev
Headers:
  Authorization: Bearer <your-jwt-token>
  Content-Type: application/json

Body:
{
  "image": "base64-encoded-image-data" | "https://image-url.com/image.jpg",
  "features": [
    {
      "type": "TEXT_DETECTION",
      "maxResults": 50
    }
  ],
  "imageContext": {
    "languageHints": ["en", "es", "fr"]
  }
}
```

### Response Format

```typescript
{
  "fullText": "Complete detected text",
  "textAnnotations": [
    {
      "id": "0",
      "text": "Detected text",
      "boundingBox": {
        "vertices": [
          {"x": 10, "y": 20},
          {"x": 100, "y": 20},
          {"x": 100, "y": 40},
          {"x": 10, "y": 40}
        ]
      },
      "confidence": 0.95
    }
  ],
  "pages": [...],
  "rawResponse": {...}
}
```

## Feature Types Available

- `TEXT_DETECTION`: Detect and extract text from images
- `DOCUMENT_TEXT_DETECTION`: Dense text detection (better for documents)
- `LOGO_DETECTION`: Detect logos
- `LABEL_DETECTION`: Detect objects and scenes
- `FACE_DETECTION`: Detect faces
- `LANDMARK_DETECTION`: Detect landmarks
- `OBJECT_LOCALIZATION`: Detect and localize objects

## Error Handling

The function handles various error scenarios:
- Missing JWT token (401)
- Missing image data (400)
- Google Vision API errors (500)
- Image fetch errors (500)
- Service account authentication errors (500)

## Testing

You can test the function using curl:

```bash
curl -X POST https://readily-google-vision.deno.dev \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "image": "base64-image-data-here",
    "features": [{"type": "TEXT_DETECTION", "maxResults": 50}]
  }'
```

## Integration with React Native

```typescript
const detectText = async (imageUri: string) => {
  try {
    const response = await fetch('https://readily-google-vision.deno.dev', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${yourJwtToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: imageUri, // Can be base64 or URL
        features: [{ type: 'TEXT_DETECTION', maxResults: 50 }],
        imageContext: {
          languageHints: ['en', 'es', 'fr'] // Optional language hints
        }
      }),
    });
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  }
};
```

## Cost Considerations

Google Cloud Vision API pricing (as of 2024):
- First 1,000 units per month: Free
- 1,001-5,000,000 units: $1.50 per 1,000 units
- 5,000,001+ units: $0.60 per 1,000 units

Each image processed counts as 1 unit for TEXT_DETECTION.
