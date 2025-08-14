# Speech Demo Voice Upload Automation

This automation script helps you upload voice files for the speechDemo feature without manual effort.

## Quick Start

1. **Install dependencies** (if not already done):
   ```bash
   npm install node-appwrite
   ```

2. **Make sure your environment variables are set**:
   - `EXPO_PUBLIC_APPWRITE_ENDPOINT`
   - `EXPO_PUBLIC_APPWRITE_PROJECT_ID`
   - `EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID`
   - `EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID`
   - `EXPO_PUBLIC_APPWRITE_SPEECH_ASSESS_BUCKET_ID`

3. **Run the script for English**:
   ```bash
   node ./scripts/upload-speech-demo-voices.js en
   ```

   Or using npm script:
   ```bash
   npm run upload-speech-voices en
   ```

## What the Script Does

1. **Checks if data exists**: Looks for existing English sentences in your Appwrite database
2. **Populates data**: If no data exists, creates 10 English sentences with metadata
3. **Generates audio**: Creates TTS audio using `readily-tts-admin.deno.dev` (no JWT required)
4. **Uploads files**: Stores audio files in your Appwrite storage bucket
5. **Updates database**: Links audio file IDs to sentence records

## Features

- ✅ Uses `readily-tts-admin.deno.dev` endpoint (no JWT authentication needed)
- ✅ Generates both normal and turtle (slow) speed audio
- ✅ Randomly assigns voices for variety
- ✅ Handles retries and rate limiting
- ✅ Updates Appwrite database and storage automatically
- ✅ Comprehensive error handling and logging

## Sample Output

```
🎙️  Speech Demo Voice Upload Automation
=====================================

✅ Configuration validated
✅ Appwrite clients initialized

🚀 Processing English language...
✅ English data already exists in database
🎯 Processing audio for English...
📋 Found 10 English sentences
🎵 Processing normal audio for sentence 1: "My family enjoys watching movies together..."
🎵 Generating normal audio...
✅ Uploaded audio: en_0_normal.mp3 (507f1f77bcf86cd799439011)
✅ normal audio processed and uploaded
🎵 Processing turtle audio for sentence 1: "My family enjoys watching movies together..."
🎵 Generating turtle audio...
✅ Uploaded audio: en_0_turtle.mp3 (507f1f77bcf86cd799439012)
✅ turtle audio processed and uploaded
...
🎉 Audio processing complete: 20 files processed, 0 errors
✅ Completed processing for English

🎉 Script completed successfully!
```

## Extending for Other Languages

To add support for more languages:

1. Add language data to `SPEECH_ASSESSMENT_LANGUAGES` array
2. Add voice configuration to `GOOGLE_TTS_CHIRP_CODES` object
3. Update the script's main function to accept the new language code

## Troubleshooting

**Missing environment variables**: Make sure all required `EXPO_PUBLIC_*` variables are set in your environment.

**API errors**: The script uses `readily-tts-admin.deno.dev` which shouldn't require JWT authentication. If you get API errors, check the endpoint is accessible.

**Storage errors**: Ensure your Appwrite storage bucket exists and has proper permissions.

**Rate limiting**: The script includes 1-second delays between requests to avoid overwhelming the TTS API.

## Manual Testing

You can test the TTS API directly:

```bash
curl -X POST https://readily-tts-admin.deno.dev \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello world",
    "langCode": "en-US", 
    "voiceName": "en-US-Chirp3-HD-Charon",
    "speakingRate": 1.0
  }'
```

This should return audio content in base64 format.
