import { generateStoryImage } from "@/utils/storyImage";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Button,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput
} from "react-native";

export default function ImagenGeneratorScreen() {
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [debug, setDebug] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateImage = async () => {
    setLoading(true);
    setImageUrl(null);
    setDebug(null);
    setError(null);
    try {
      const url = await generateStoryImage(prompt);
      setImageUrl(url.fileUrl);
      setDebug({ success: true, ...url });
    } catch (e: any) {
      // Try to extract error details from a possible fetch error
      let errorDetails: any = {
        message: e?.message || 'Failed to generate image',
        stack: e?.stack || '',
      };
      // If the error has a response or data property, include it
      if (e?.response) {
        try {
          const data = await e.response.json?.() || await e.response.text?.();
          errorDetails.gptResponse = data;
        } catch {}
      } else if (e?.data) {
        errorDetails.gptResponse = e.data;
      }
      setError(errorDetails.message);
      setDebug({ error: errorDetails });
    }
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>
        Generate Image (Google Imagen 4 via Vertex AI)
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your prompt (e.g., a cat reading a book)"
        value={prompt}
        onChangeText={setPrompt}
      />
      <Button
        title={loading ? "Generating..." : "Generate Image"}
        onPress={handleGenerateImage}
        disabled={loading || !prompt.trim()}
      />
      {loading && <ActivityIndicator className="mt-5" />}
      {error && (
        <>
          <Text style={{ color: 'red', marginTop: 10, fontWeight: 'bold' }}>{error}</Text>
          {debug?.error && (
            <ScrollView style={[styles.debugBox, { backgroundColor: '#3a2323', borderColor: 'red', borderWidth: 1 }]}> 
              <Text selectable style={{ color: '#fff' }}>{JSON.stringify(debug.error, null, 2)}</Text>
            </ScrollView>
          )}
        </>
      )}
      {imageUrl && (
        <>
          <Text style={styles.subheading}>Generated Image</Text>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
          />
          <Text selectable style={{ fontSize: 12, color: '#555', marginBottom: 8 }}>Image URL: {imageUrl}</Text>
        </>
      )}
      <Text style={styles.subheading}>Debug Info</Text>
      <ScrollView style={styles.debugBox}>
        <Text selectable>{JSON.stringify(debug, null, 2)}</Text>
      </ScrollView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
    backgroundColor: "#fafcff",
    alignItems: "stretch",
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#34495e",
  },
  subheading: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 24,
    marginBottom: 8,
    color: "#2d3436",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: 240,
    borderRadius: 16,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#f4f4f4",
  },
  debugBox: {
    backgroundColor: "#23272f",
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    minHeight: 80,
    maxHeight: 300,
  },
});
