// import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
// import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
// import { Picker } from '@react-native-picker/picker';
// import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
// import * as FileSystem from 'expo-file-system';
// import React, { useEffect, useState } from 'react';
// import { ActivityIndicator, Button, ScrollView, Text, TextInput, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// export default function GoogleTTSBasic() {
//   const [text, setText] = useState('');
//   const [selectedLang, setSelectedLang] = useState('en');
//   const [audioUri, setAudioUri] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<any>(null);

//   // For playback
//   const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
//   const status = useAudioPlayerStatus(player);

//   // Clean up cache file when component unmounts or audio changes
//   useEffect(() => {
//     const prevAudioUri = audioUri;
//     return () => {
//       if (
//         FileSystem.cacheDirectory &&
//         typeof prevAudioUri === 'string' &&
//         prevAudioUri.startsWith(FileSystem.cacheDirectory)
//       ) {
//         FileSystem.deleteAsync(prevAudioUri, { idempotent: true }).catch(() => {});
//       }
//     };
//   }, [audioUri]);

//   const synthesize = async () => {
//     setLoading(true);
//     setError(null);
//     setAudioUri(null);
//     try {
//       const normalizedText = text.trim();
//       const { languageCode, voice } =
//         GOOGLE_TTS_STANDARD_CODES[selectedLang as keyof typeof GOOGLE_TTS_STANDARD_CODES] ||
//         { languageCode: "en-US", voice: "en-US-Wavenet-D" };

//       const resp = await fetch(FUNCTION_URL, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//         },
//         body: JSON.stringify({ text: normalizedText, langCode: languageCode, voiceName: voice }),
//       });
//       const data = await resp.json();

//       if (data.audioContent) {
//         if (!FileSystem.cacheDirectory) throw new Error("No cache directory available");
//         const fileUri = FileSystem.cacheDirectory + `tts-output-${Date.now()}.mp3`;
//         await FileSystem.writeAsStringAsync(fileUri, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//         setAudioUri(fileUri);
//         player.play(); // auto play
//       } else {
//         setError(data);
//       }
//     } catch (err) {
//       setError({ error: 'Network or client error', details: err });
//     }
//     setLoading(false);
//   };

//   return (
//     <SafeAreaView className="flex-1 bg-white">
//       <ScrollView contentContainerStyle={{ padding: 20 }}>
//         <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
//           Google TTS (Test only)
//         </Text>
//         <TextInput
//           placeholder="Enter text to synthesize"
//           value={text}
//           onChangeText={setText}
//           multiline
//           style={{
//             borderWidth: 1,
//             borderColor: '#ccc',
//             marginVertical: 10,
//             padding: 12,
//             minHeight: 60,
//             textAlignVertical: 'top',
//           }}
//         />
//         <Text style={{ marginTop: 10 }}>Select Language:</Text>
//         <View
//           style={{
//             borderWidth: 1,
//             borderColor: '#ccc',
//             borderRadius: 6,
//             marginVertical: 10,
//             backgroundColor: '#fff',
//           }}
//         >
//           <Picker
//             selectedValue={selectedLang}
//             onValueChange={setSelectedLang}
//           >
//             {LEARN_LANGUAGES.map(l => (
//               <Picker.Item key={l.code} label={l.label} value={l.code} />
//             ))}
//           </Picker>
//         </View>
//         <Button
//           title="Synthesize Speech"
//           onPress={synthesize}
//           disabled={loading || !text.trim()}
//         />
//         {loading && <ActivityIndicator style={{ marginTop: 20 }} />}
//         {audioUri && (
//           <View style={{ marginTop: 20 }}>
//             <Button
//               title={status?.playing ? "Playing..." : "Play Audio"}
//               onPress={() => player.play()}
//               disabled={status?.playing}
//             />
//           </View>
//         )}
//         {error ? (
//           <View style={{
//             marginTop: 20,
//             backgroundColor: '#ffecec',
//             borderRadius: 6,
//             padding: 10,
//           }}>
//             <Text style={{ color: '#cc0000', fontWeight: 'bold' }}>Error Debug Info:</Text>
//             <Text selectable style={{ fontFamily: 'monospace', fontSize: 13, marginTop: 4 }}>
//               {JSON.stringify(error, null, 2)}
//             </Text>
//           </View>
//         ) : null}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }


// import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
// import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
// import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
// import { Picker } from '@react-native-picker/picker';
// import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
// import * as FileSystem from 'expo-file-system';
// import React, { useEffect, useState } from 'react';
// import { ActivityIndicator, Button, ScrollView, Text, TextInput, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// const defaultStandardVoice = { languageCode: "en-US", voice: "en-US-Wavenet-D" };
// const defaultChirpVoices = [
//   { label: "male1", voice: "en-US-Chirp3-HD-Charon" },
//   { label: "male2", voice: "en-US-Chirp3-HD-Puck" },
//   { label: "female1", voice: "en-US-Chirp3-HD-Aoede" },
//   { label: "female2", voice: "en-US-Chirp3-HD-Zephyr" }
// ];

// export default function GoogleTTSBasic() {
//   const [text, setText] = useState('');
//   const [selectedLang, setSelectedLang] = useState('en');
//   const [audioUris, setAudioUris] = useState<(string | null)[]>([null, null, null, null, null]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<any>(null);

//   // Audio players for all 5 voices
//   const players = audioUris.map(uri =>
//     useAudioPlayer(uri ? { uri } : undefined)
//   );
//   const statuses = players.map(player => useAudioPlayerStatus(player));

//   // Clean up cache files
//   useEffect(() => {
//     const prevUris = [...audioUris];
//     return () => {
//       prevUris.forEach(prevAudioUri => {
//         if (
//           FileSystem.cacheDirectory &&
//           typeof prevAudioUri === 'string' &&
//           prevAudioUri.startsWith(FileSystem.cacheDirectory)
//         ) {
//           FileSystem.deleteAsync(prevAudioUri, { idempotent: true }).catch(() => {});
//         }
//       });
//     };
//   }, [audioUris]);

//   const synthesize = async () => {
//     setLoading(true);
//     setError(null);
//     setAudioUris([null, null, null, null, null]);
//     try {
//       const normalizedText = text.trim();
//       // Standard voice
//       const { languageCode, voice } =
//         GOOGLE_TTS_STANDARD_CODES[selectedLang as keyof typeof GOOGLE_TTS_STANDARD_CODES] ||
//         defaultStandardVoice;

//       // Chirp voices (4)
//       const chirpLang =
//         GOOGLE_TTS_CHIRP_CODES[selectedLang as keyof typeof GOOGLE_TTS_CHIRP_CODES] ||
//         { languageCode: "en-US", voices: defaultChirpVoices };

//       // 5 voice synth requests: [standard, chirp1, chirp2, chirp3, chirp4]
//       const voiceReqs = [
//         { label: 'standard', langCode: languageCode, voiceName: voice },
//         ...chirpLang.voices.map(v => ({
//           label: v.label,
//           langCode: chirpLang.languageCode,
//           voiceName: v.voice
//         }))
//       ];

//       // Parallel synthesize
//       const audioResults = await Promise.all(
//         voiceReqs.map(async ({ langCode, voiceName }, idx) => {
//           try {
//             const resp = await fetch(FUNCTION_URL, {
//               method: 'POST',
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//               },
//               body: JSON.stringify({ text: normalizedText, langCode, voiceName }),
//             });
//             const data = await resp.json();
//             if (data.audioContent && FileSystem.cacheDirectory) {
//               const fileUri = FileSystem.cacheDirectory + `tts-output-${Date.now()}-${idx}.mp3`;
//               await FileSystem.writeAsStringAsync(fileUri, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//               return fileUri;
//             }
//             return null;
//           } catch {
//             return null;
//           }
//         })
//       );
//       setAudioUris(audioResults);
//       // Autoplay the first (standard) one
//       if (audioResults[0]) players[0].play();
//     } catch (err) {
//       setError({ error: 'Network or client error', details: err });
//     }
//     setLoading(false);
//   };

//   return (
//     <SafeAreaView className="flex-1 bg-white">
//       <ScrollView contentContainerStyle={{ padding: 20 }}>
//         <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
//           Google TTS (Test 5 voices: 1 Standard + 4 Chirp)
//         </Text>
//         <TextInput
//           placeholder="Enter text to synthesize"
//           value={text}
//           onChangeText={setText}
//           multiline
//           style={{
//             borderWidth: 1,
//             borderColor: '#ccc',
//             marginVertical: 10,
//             padding: 12,
//             minHeight: 60,
//             textAlignVertical: 'top',
//           }}
//         />
//         <Text style={{ marginTop: 10 }}>Select Language:</Text>
//         <View
//           style={{
//             borderWidth: 1,
//             borderColor: '#ccc',
//             borderRadius: 6,
//             marginVertical: 10,
//             backgroundColor: '#fff',
//           }}
//         >
//           <Picker
//             selectedValue={selectedLang}
//             onValueChange={setSelectedLang}
//           >
//             {LEARN_LANGUAGES.map(l => (
//               <Picker.Item key={l.code} label={l.label} value={l.code} />
//             ))}
//           </Picker>
//         </View>
//         <Button
//           title="Synthesize Speech"
//           onPress={synthesize}
//           disabled={loading || !text.trim()}
//         />
//         {loading && <ActivityIndicator style={{ marginTop: 20 }} />}
//         {audioUris.some(Boolean) && (
//           <View style={{ marginTop: 20 }}>
//             {audioUris.map((uri, idx) => (
//               uri && (
//                 <View key={idx} style={{ marginBottom: 10 }}>
//                   <Text style={{ fontWeight: 'bold' }}>
//                     {idx === 0 ? 'Standard' : `Chirp: ${GOOGLE_TTS_CHIRP_CODES[selectedLang as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.voices[idx - 1]?.label || `Voice ${idx}`}`}
//                   </Text>
//                   <Button
//                     title={statuses[idx]?.playing ? "Playing..." : "Play Audio"}
//                     onPress={() => players[idx].play()}
//                     disabled={statuses[idx]?.playing}
//                   />
//                 </View>
//               )
//             ))}
//           </View>
//         )}
//         {error ? (
//           <View style={{
//             marginTop: 20,
//             backgroundColor: '#ffecec',
//             borderRadius: 6,
//             padding: 10,
//           }}>
//             <Text style={{ color: '#cc0000', fontWeight: 'bold' }}>Error Debug Info:</Text>
//             <Text selectable style={{ fontFamily: 'monospace', fontSize: 13, marginTop: 4 }}>
//               {JSON.stringify(error, null, 2)}
//             </Text>
//           </View>
//         ) : null}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }


import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { Picker } from '@react-native-picker/picker';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FUNCTION_URL = "https://readily-googletts.deno.dev";

const defaultStandardVoice = { languageCode: "en-US", voice: "en-US-Wavenet-D" };
const defaultChirpVoices = [
  { label: "male1", voice: "en-US-Chirp3-HD-Charon" },
  { label: "male2", voice: "en-US-Chirp3-HD-Puck" },
  { label: "female1", voice: "en-US-Chirp3-HD-Aoede" },
  { label: "female2", voice: "en-US-Chirp3-HD-Zephyr" }
];

export default function GoogleTTSBasic() {
  const [text, setText] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [audioUris, setAudioUris] = useState([null, null, null, null, null]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Audio players for all 5 voices
  const players = audioUris.map(uri =>
    useAudioPlayer(uri ? { uri } : undefined)
  );
  const statuses = players.map(player => useAudioPlayerStatus(player));

  // Clean up cache files
  useEffect(() => {
    const prevUris = [...audioUris];
    return () => {
      prevUris.forEach(prevAudioUri => {
        if (
          FileSystem.cacheDirectory &&
          typeof prevAudioUri === 'string' &&
          prevAudioUri.startsWith(FileSystem.cacheDirectory)
        ) {
          FileSystem.deleteAsync(prevAudioUri, { idempotent: true }).catch(() => {});
        }
      });
    };
  }, [audioUris]);

  const synthesize = async () => {
    setLoading(true);
    setError(null);
    setAudioUris([null, null, null, null, null]);
    try {
      const normalizedText = text.trim();
      // Standard voice
      const { languageCode, voice } =
        GOOGLE_TTS_STANDARD_CODES[selectedLang] ||
        defaultStandardVoice;

      // Chirp voices (4)
      const chirpLang =
        GOOGLE_TTS_CHIRP_CODES[selectedLang] ||
        { languageCode: "en-US", voices: defaultChirpVoices };

      // 5 voice synth requests: [standard, chirp1, chirp2, chirp3, chirp4]
      const voiceReqs = [
        { label: 'standard', langCode: languageCode, voiceName: voice },
        ...chirpLang.voices.map(v => ({
          label: v.label,
          langCode: chirpLang.languageCode,
          voiceName: v.voice
        }))
      ];

      // Parallel synthesize
      const audioResults = await Promise.all(
        voiceReqs.map(async ({ langCode, voiceName }, idx) => {
          try {
            const resp = await fetch(FUNCTION_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ text: normalizedText, langCode, voiceName }),
            });
            const data = await resp.json();
            if (data.audioContent && FileSystem.cacheDirectory) {
              const fileUri = FileSystem.cacheDirectory + `tts-output-${Date.now()}-${idx}.mp3`;
              await FileSystem.writeAsStringAsync(fileUri, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
              return fileUri;
            }
            return null;
          } catch {
            return null;
          }
        })
      );
      setAudioUris(audioResults);
      // Autoplay the first (standard) one
      if (audioResults[0]) players[0].play();
    } catch (err) {
      setError({ error: 'Network or client error', details: err });
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
          Google TTS (Test 5 voices: 1 Standard + 4 Chirp)
        </Text>
        <TextInput
          placeholder="Enter text to synthesize"
          value={text}
          onChangeText={setText}
          multiline
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            marginVertical: 10,
            padding: 12,
            minHeight: 60,
            textAlignVertical: 'top',
          }}
        />
        <Text style={{ marginTop: 10 }}>Select Language:</Text>
        <View
          style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 6,
            marginVertical: 10,
            backgroundColor: '#fff',
          }}
        >
          <Picker
            selectedValue={selectedLang}
            onValueChange={setSelectedLang}
          >
            {LEARN_LANGUAGES.map(l => (
              <Picker.Item key={l.code} label={l.label} value={l.code} />
            ))}
          </Picker>
        </View>
        <Button
          title="Synthesize Speech"
          onPress={synthesize}
          disabled={loading || !text.trim()}
        />
        {loading && <ActivityIndicator style={{ marginTop: 20 }} />}
        {audioUris.some(Boolean) && (
          <View style={{ marginTop: 20 }}>
            {audioUris.map((uri, idx) => (
              uri && (
                <View key={idx} style={{ marginBottom: 10 }}>
                  <Text style={{ fontWeight: 'bold' }}>
                    {idx === 0 ? 'Standard' : `Chirp: ${GOOGLE_TTS_CHIRP_CODES[selectedLang]?.voices[idx - 1]?.label || `Voice ${idx}`}`}
                  </Text>
                  <Button
                    title={statuses[idx]?.playing ? "Playing..." : "Play Audio"}
                    onPress={() => players[idx].play()}
                    disabled={statuses[idx]?.playing}
                  />
                </View>
              )
            ))}
          </View>
        )}
        {error ? (
          <View style={{
            marginTop: 20,
            backgroundColor: '#ffecec',
            borderRadius: 6,
            padding: 10,
          }}>
            <Text style={{ color: '#cc0000', fontWeight: 'bold' }}>Error Debug Info:</Text>
            <Text selectable style={{ fontFamily: 'monospace', fontSize: 13, marginTop: 4 }}>
              {JSON.stringify(error, null, 2)}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
