// import { getCurrentUser, storage } from '@/lib/appwrite';
// import * as FileSystem from 'expo-file-system';
// import uuid from 'react-native-uuid';

// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const IMAGEN_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/imagen`;
// const IMAGEGPT_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/imageGPT`;
// const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;

// const ANIMATED_STYLE_PROMPT = "Generate an image in an animated, cartoon, or illustration style. The image should not contain any text or words—just a pure image, no writing, no letters, no numbers. ";

// export async function generateStoryImage(prompt: string, userId?: string): Promise<{ fileUrl: string, imageID: string, localUri: string }> {
//   if (!SUPABASE_ANON_KEY || !SUPABASE_URL || !APPWRITE_STORY_IMAGE_BUCKET_ID) {
//     throw new Error('Missing Supabase or Appwrite environment variables.');
//   }
//   let uid = userId;
//   if (!uid) {
//     const user = await getCurrentUser();
//     if (!user || !user.$id) throw new Error('User not logged in');
//     uid = user.$id;
//   }
//   // Always prepend the animated style prompt
//   const fullPrompt = `${ANIMATED_STYLE_PROMPT}${prompt.trim()}`;
//   let imageUrl = '';
//   // Try /imagen first
//   try {
//     const res = await fetch(IMAGEN_FUNCTION_URL, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//         'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//       },
//       body: JSON.stringify({ prompt: fullPrompt, userId: uid }),
//     });
//     const data = await res.json();
//     if (res.ok && data.imageUrl) {
//       imageUrl = data.imageUrl;
//     } else {
//       throw new Error(data?.error || 'Failed to generate image');
//     }
//   } catch (err) {
//     // Fallback to /imageGPT
//     try {
//       const res2 = await fetch(IMAGEGPT_FUNCTION_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//         },
//         body: JSON.stringify({ prompt: fullPrompt, userId: uid }),
//       });
//       const data2 = await res2.json();
//       if (res2.ok && data2.imageUrl) {
//         imageUrl = data2.imageUrl;
//       } else {
//         throw new Error(data2?.error || 'Failed to generate image (imageGPT fallback)');
//       }
//     } catch (err2) {
//       throw new Error((err2 as any)?.message || 'Failed to generate image (both imagen and imageGPT failed)');
//     }
//   }
//   // Download image to local file and upload to Appwrite bucket (retry up to 3 times)
//   let lastErr = null;
//   for (let attempt = 1; attempt <= 3; attempt++) {
//     try {
//       const imageID = uuid.v4() as string;
//       const fileName = `${imageID}.jpg`;
//       const localUri = FileSystem.cacheDirectory + fileName;
//       await FileSystem.downloadAsync(imageUrl, localUri);
//       const info = await FileSystem.getInfoAsync(localUri, { size: true });
//       const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
//       // Upload to Appwrite bucket (retry up to 3 times)
//       let uploadErr = null;
//       for (let uploadAttempt = 1; uploadAttempt <= 3; uploadAttempt++) {
//         try {
//           const file = await storage.createFile(
//             APPWRITE_STORY_IMAGE_BUCKET_ID,
//             imageID,
//             {
//               uri: localUri,
//               name: fileName,
//               type: 'image/jpeg',
//               size: fileSize,
//             }
//           );
//           // Construct file URL (Appwrite preview endpoint)
//           const fileUrl = `${SUPABASE_URL}/storage/buckets/${APPWRITE_STORY_IMAGE_BUCKET_ID}/files/${imageID}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
//           return { fileUrl, imageID, localUri };
//         } catch (err) {
//           uploadErr = err;
//         }
//       }
//       throw uploadErr;
//     } catch (err) {
//       lastErr = err;
//     }
//   }
//   throw lastErr || new Error('Failed to download and upload story image after 3 attempts.');
// } 

import { storage } from '@/lib/appwrite';
import * as FileSystem from 'expo-file-system';
import uuid from 'react-native-uuid';

const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_ENDPOINT = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT; 
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

const IMAGEN_FUNCTION_URL = "https://readily-imagen.deno.dev";
const IMAGEGPT_FUNCTION_URL = "https://readily-imagegpt.deno.dev";
const ANIMATED_STYLE_PROMPT = "Generate an image in an animated, cartoon, or illustration style. The image should not contain any text or words—just a pure image, no writing, no letters, no numbers. ";

export async function generateStoryImage(prompt: string): Promise<{ fileUrl: string, imageID: string, localUri: string }> {
  if (!APPWRITE_STORY_IMAGE_BUCKET_ID || !APPWRITE_ENDPOINT || !APPWRITE_PROJECT_ID) {
    throw new Error('Missing Appwrite environment variables.');
  }

  // Always prepend the animated style prompt
  const fullPrompt = `${ANIMATED_STYLE_PROMPT}${prompt.trim()}`;
  let imageUrl = '';

  // Try /imagen first
  try {
    const res = await fetch(IMAGEN_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: fullPrompt }),
    });
    const data = await res.json();
    if (res.ok && data.imageUrl) {
      imageUrl = data.imageUrl;
    } else {
      throw new Error(data?.error || 'Failed to generate image');
    }
  } catch (err) {
    // Fallback to /imageGPT
    try {
      const res2 = await fetch(IMAGEGPT_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: fullPrompt }),
      });
      const data2 = await res2.json();
      if (res2.ok && data2.imageUrl) {
        imageUrl = data2.imageUrl;
      } else {
        throw new Error(data2?.error || 'Failed to generate image (imageGPT fallback)');
      }
    } catch (err2) {
      throw new Error((err2 as any)?.message || 'Failed to generate image (both imagen and imageGPT failed)');
    }
  }

  // Download image to local file and upload to Appwrite bucket (retry up to 3 times)
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const imageID = uuid.v4() as string;
      const fileName = `${imageID}.jpg`;
      const localUri = FileSystem.cacheDirectory + fileName;
      await FileSystem.downloadAsync(imageUrl, localUri);
      const info = await FileSystem.getInfoAsync(localUri, { size: true });
      const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
      // Upload to Appwrite bucket (retry up to 3 times)
      let uploadErr = null;
      for (let uploadAttempt = 1; uploadAttempt <= 3; uploadAttempt++) {
        try {
          await storage.createFile(
            APPWRITE_STORY_IMAGE_BUCKET_ID,
            imageID,
            {
              uri: localUri,
              name: fileName,
              type: 'image/jpeg',
              size: fileSize,
            }
          );
          // Construct file URL (Appwrite preview endpoint)
          const fileUrl = `${APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_STORY_IMAGE_BUCKET_ID}/files/${imageID}/view?project=${APPWRITE_PROJECT_ID}`;
          return { fileUrl, imageID, localUri };
        } catch (err) {
          uploadErr = err;
        }
      }
      throw uploadErr;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Failed to download and upload story image after 3 attempts.');
}
