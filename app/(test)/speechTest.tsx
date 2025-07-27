import { fetchWithJwt } from '@/lib/appwrite'; // Make sure this works in your setup!
import { useAudioRecorder } from '@siteed/expo-audio-studio';
import * as FileSystem from 'expo-file-system';
import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

const API_URL = 'https://b23943636b3e.ngrok-free.app/api/speech-assessment';
const SENTENCE = "My family enjoys watching movies together on Friday nights.";

// Helper: get WAV header as hex for debug
function hexHeader(buffer: Uint8Array) {
  return Array.from(buffer.slice(0, 16))
    .map((b: number) => b.toString(16).padStart(2, '0'))
    .join(' ')
    .toUpperCase();
}

export default function BareSpeechTest() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");

  // Azure optimal config: 16kHz, mono, 16-bit PCM WAV
  const { startRecording, stopRecording } = useAudioRecorder({
    sampleRate: 16000,
    channels: 1,
    encoding: 'pcm_16bit',
    outputFormat: 'wav',
  } as any);

  const onRecord = async () => {
    if (isRecording) {
      setIsProcessing(true);
      try {
        const audio = await stopRecording();
        setIsRecording(false);

        const fileUri = audio?.fileUri;
        if (!fileUri) throw new Error('No recording found');

        // Base64 for backend
        const base64 = await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // --- Debug: WAV header hex
        const bin = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.Base64 });
        const buffer = Uint8Array.from(atob(bin), c => c.charCodeAt(0));
        const headerHex = hexHeader(buffer);
        const extension = fileUri.split('.').pop();
        setDebugInfo(
          `File extension: ${extension}\n` +
          `File URI: ${fileUri}\n` +
          `Header bytes (hex): ${headerHex} (should start with 52 49 46 46 for WAV)`
        );

        // --- POST to backend using fetchWithJwt
        const res = await fetchWithJwt(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioData: base64,
            referenceText: SENTENCE,
            languageCode: 'en-US',
          }),
        });

        const data = await res.json();
        setResult(data);

        // Log full Azure result to Metro/dev console
        console.log("Azure Pronunciation Result:", data);

        if (!res.ok) {
          setDebugInfo(dbg => dbg + `\n\nUpload failed: ${JSON.stringify(data)}`);
          Alert.alert('Error', JSON.stringify(data));
        }
      } catch (e: any) {
        setDebugInfo(dbg => dbg + `\n\nUpload failed: ${e?.message || String(e)}`);
        Alert.alert('Error', e?.message || String(e));
      } finally {
        setIsProcessing(false);
      }
    } else {
      await startRecording({
        sampleRate: 16000,
        channels: 1,
        encoding: 'pcm_16bit',
        outputFormat: 'wav'
      } as any);
      setIsRecording(true);
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'flex-start', alignItems: 'center', paddingTop: 60 }}>
      <Text style={{ fontSize: 22, marginBottom: 24 }}>{SENTENCE}</Text>
      <TouchableOpacity
        onPress={onRecord}
        style={{
          backgroundColor: isProcessing ? 'orange' : isRecording ? 'red' : 'blue',
          padding: 24,
          borderRadius: 32,
        }}
        disabled={isProcessing}
      >
        <Text style={{ color: 'white', fontSize: 20 }}>
          {isProcessing
            ? 'Processing...'
            : isRecording
              ? 'Stop Recording'
              : 'Start Recording'}
        </Text>
      </TouchableOpacity>
      <Text style={{
        fontSize: 14,
        color: '#666',
        marginTop: 24,
        marginBottom: 4,
        textAlign: 'left',
        width: '90%',
      }}>
        {debugInfo}
      </Text>
      {result && (
        <View style={{ marginTop: 20, padding: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold' }}>Result:</Text>
          <Text selectable style={{ fontSize: 15 }}>
            {JSON.stringify(result, null, 2)}
          </Text>
        </View>
      )}
    </View>
  );
}
