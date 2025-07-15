import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { fetchWithJwt } from '@/lib/appwrite';
import { Picker } from '@react-native-picker/picker';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FUNCTION_URL = "https://readily-googletts.deno.dev";

const defaultStandardVoice = { languageCode: "en-US", voice: "en-US-Neural2-D" };
const defaultChirpVoices = [
  { label: "male1", voice: "en-US-Chirp3-HD-Charon" },
  { label: "male2", voice: "en-US-Chirp3-HD-Puck" },
  { label: "female1", voice: "en-US-Chirp3-HD-Aoede" },
  { label: "female2", voice: "en-US-Chirp3-HD-Zephyr" }
];

function AudioPlayerButton({ uri, label }: { uri: string | null, label: string }) {
  const player = useAudioPlayer(uri ? { uri } : undefined);
  const status = useAudioPlayerStatus(player);

  if (!uri) return null;
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ fontWeight: 'bold' }}>{label}</Text>
      <Button
        title={status?.playing ? "Playing..." : "Play Audio"}
        onPress={() => player.play()}
        disabled={status?.playing}
      />
    </View>
  );
}

export default function GoogleTTSBasic() {
  const [text, setText] = useState<string>('');
  const [selectedLang, setSelectedLang] = useState<string>('en');
  const [audioUris, setAudioUris] = useState<(string | null)[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<any>(null);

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
    setAudioUris([]);
    try {
      const normalizedText = text.trim();
      // Standard voice
      const { languageCode, voice } =
        GOOGLE_TTS_STANDARD_CODES[selectedLang as keyof typeof GOOGLE_TTS_STANDARD_CODES] ||
        defaultStandardVoice;

      // Chirp voices (all for the language)
      const chirpLang =
        GOOGLE_TTS_CHIRP_CODES[selectedLang as keyof typeof GOOGLE_TTS_CHIRP_CODES] ||
        { languageCode: "en-US", voices: [] };

      // 1 standard + all chirp voices
      const voiceReqs = [
        { label: 'Standard', langCode: languageCode, voiceName: voice, name: 'Standard', gender: '' },
        ...chirpLang.voices.map((v: any) => ({
          label: v.name,
          langCode: chirpLang.languageCode,
          voiceName: v.voice,
          name: v.name,
          gender: v.gender
        }))
      ];

      // Parallel synthesize
      const audioResults = await Promise.all(
        voiceReqs.map(async ({ langCode, voiceName }, idx) => {
          try {
            const resp = await fetchWithJwt(FUNCTION_URL, {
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
    } catch (err) {
      setError({ error: 'Network or client error', details: err });
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
          Google TTS (Test all voices: 1 Standard + all Chirp voices)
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
              <AudioPlayerButton
                key={idx}
                uri={uri}
                label={
                  idx === 0
                    ? 'Standard'
                    : `${GOOGLE_TTS_CHIRP_CODES[selectedLang as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.voices[idx - 1]?.name || `Voice ${idx}`}` +
                      ` (${GOOGLE_TTS_CHIRP_CODES[selectedLang as keyof typeof GOOGLE_TTS_CHIRP_CODES]?.voices[idx - 1]?.gender || ''})`
                }
              />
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
