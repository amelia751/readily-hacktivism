import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as FileSystem from "expo-file-system";
import React, { useState } from "react";
import { ActivityIndicator, Button, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Update this URL to your deployed Deno function:
const FUNCTION_URL = "https://readily-elevenlabs.deno.dev";

// Helper to convert ArrayBuffer to base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  // @ts-ignore
  return globalThis.btoa(binary);
}

function AudioPlayerButton({ uri }: { uri: string | null }) {
  const player = useAudioPlayer(uri ? { uri } : undefined);
  const status = useAudioPlayerStatus(player);
  if (!uri) return null;
  return (
    <Button
      title={status?.playing ? "Playing..." : "Play Audio"}
      onPress={() => player.play()}
      disabled={status?.playing}
    />
  );
}

export default function App() {
  const [text, setText] = useState('');
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  function log(msg: string, data?: any) {
    setLogs((prev) => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] ${msg}${data !== undefined ? ": " + JSON.stringify(data, null, 2) : ""}`,
    ]);
  }

  async function synthesize() {
    setLoading(true);
    setAudioUri(null);
    setLogs([]);
    try {
      log("Starting synthesis for text", text);
      log("POSTing to", FUNCTION_URL);
      const resp = await fetch(FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      log("Fetch complete. Status", resp.status);

      if (!resp.ok) {
        const errTxt = await resp.text();
        log("Error response from server", errTxt);
        throw new Error(errTxt);
      }

      // Read as ArrayBuffer (binary audio)
      const arrayBuffer = await resp.arrayBuffer();
      log("Fetched arrayBuffer", { byteLength: arrayBuffer.byteLength });

      // Convert to base64 for FileSystem
      const base64 = arrayBufferToBase64(arrayBuffer);
      log("Converted to base64", base64.slice(0, 50) + "...");

      // Save as mp3
      if (FileSystem.cacheDirectory) {
        const fileUri = FileSystem.cacheDirectory + `tts-debug-${Date.now()}.mp3`;
        log("Writing MP3 file to", fileUri);
        await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
        log("File written successfully", fileUri);
        setAudioUri(fileUri);
      }
    } catch (err: any) {
      log("Synthesis error", err?.message || err);
    } finally {
      setLoading(false);
      log("Synthesis finished.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fafafa" }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontWeight: "bold", fontSize: 18, marginBottom: 8 }}>ElevenLabs TTS Demo</Text>
        <TextInput
          placeholder="Type text"
          value={text}
          onChangeText={setText}
          style={{
            borderWidth: 1,
            borderColor: "#aaa",
            padding: 12,
            marginBottom: 20,
            backgroundColor: "#fff",
            borderRadius: 6,
          }}
        />
        <Button title="Synthesize" onPress={synthesize} disabled={loading || !text.trim()} />
        {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
        {audioUri && (
          <View style={{ marginTop: 20 }}>
            <AudioPlayerButton uri={audioUri} />
            <Text style={{ fontSize: 12, color: "#666", marginTop: 6 }}>File URI: {audioUri}</Text>
          </View>
        )}
        <Text style={{ marginTop: 24, fontWeight: "bold" }}>Logs:</Text>
        <ScrollView style={{ maxHeight: 320, backgroundColor: "#222", marginTop: 8, borderRadius: 6 }}>
          <Text
            selectable
            style={{
              color: "#eee",
              fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
              fontSize: 13,
              padding: 10,
            }}
          >
            {logs.join("\n\n")}
          </Text>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}
