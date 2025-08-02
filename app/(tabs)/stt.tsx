import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { Picker } from '@react-native-picker/picker';
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import * as FileSystem from 'expo-file-system';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const AZURE_SPEECH_PROXY = 'https://readily-azure-stt.deno.dev';

// Azure locale mapping for supported languages
const AZURE_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
  it: 'it-IT',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ru: 'ru-RU',
  vi: 'vi-VN',
  id: 'id-ID',
  nl: 'nl-NL',
  pl: 'pl-PL',
  pt: 'pt-PT',
  hi: 'hi-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  zh: 'zh-CN',
  'zh-CN': 'zh-CN',
  ar: 'ar-SA',
  uk: 'uk-UA',
  tr: 'tr-TR',
  th: 'th-TH',
  sv: 'sv-SE',
  fi: 'fi-FI',
};

export default function STTScreen() {
  const [selectedLang, setSelectedLang] = useState('en-US');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioUri, setAudioUri] = useState<string | null>(null);

  // Get the latest recording status
  const { startRecording, stopRecording } = useAudioRecorder();

  const handleRecordPress = async () => {
    if (isRecording) {
      // If currently recording, stop and process
      setLoading(true);
      try {
        const audio = await stopRecording();
        setIsRecording(false);

        if (!audio?.fileUri) throw new Error('No recording found');
        setAudioUri(audio.fileUri);

        const fileInfo = await FileSystem.getInfoAsync(audio.fileUri);
        const fileUri = fileInfo.uri;

        const fileBlob = {
          uri: fileUri,
          type: 'audio/wav',
          name: 'audio.wav'
        } as any;

        const formData = new FormData();
        formData.append('audio', fileBlob);
        // Map to Azure locale code if available
        const azureLang = AZURE_LOCALE_MAP[selectedLang] || selectedLang;
        formData.append('language', azureLang);

        const res = await fetch(AZURE_SPEECH_PROXY, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          throw new Error(await res.text());
        }

        const data = await res.json();
        setTranscript(data.transcript || '(No transcript)');
      } catch (e: any) {
        Alert.alert('STT Error', e.message || String(e));
      }
      setLoading(false);
    } else {
      // Not recording, so start
      setTranscript('');
      setAudioUri(null);
      try {
        await startRecording({
          sampleRate: 16000,
          channels: 1,
          encoding: 'pcm_16bit'
        });
        setIsRecording(true);
      } catch (e: any) {
        Alert.alert('Error', e.message || String(e));
      }
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>AI Speech to Text</Text>

      <View style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 16, width: 280 }}>
        <Picker
          selectedValue={selectedLang}
          onValueChange={setSelectedLang}
          style={{ width: 280 }}
        >
          {LEARN_LANGUAGES.map(lang => (
            <Picker.Item key={lang.code} label={lang.label} value={lang.code} />
          ))}
        </Picker>
      </View>

      <TouchableOpacity
        onPress={handleRecordPress}
        style={{
          backgroundColor: isRecording ? '#dc2626' : '#4f46e5',
          padding: 32,
          borderRadius: 999,
          marginBottom: 32,
        }}
        disabled={loading}
      >
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18 }}>
          {isRecording ? 'Tap to stop' : 'Tap to record'}
        </Text>
      </TouchableOpacity>

      {loading && <ActivityIndicator />}

      {!!audioUri && (
        <Text style={{ color: '#888', marginBottom: 10, fontStyle: 'italic' }}>
          Audio file: {audioUri.slice(-20)}
        </Text>
      )}

      {transcript !== '' && (
        <View style={{ marginTop: 24, padding: 16, backgroundColor: '#eef', borderRadius: 8 }}>
          <Text style={{ fontWeight: 'bold', marginBottom: 6 }}>Transcript:</Text>
          <Text style={{ fontSize: 16 }}>{transcript}</Text>
        </View>
      )}
    </ScrollView>
  );
}
