import React, { useState } from "react";
import {
  ActivityIndicator,
  Button,
  Image,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet
} from "react-native";
import { fetchWithJwt } from "@/lib/appwrite";

const IMAGEN_FUNCTION_URL = "https://readily-imagen.deno.dev";
const ANIMATED_STYLE_PROMPT = "Generate an image in an animated, cartoon, or illustration style. The image should not contain any text or words—just a pure image, no writing, no letters, no numbers. ";

export default function ImageTestTab() {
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
      const fullPrompt = `${ANIMATED_STYLE_PROMPT}${prompt.trim()}`;
      
      const res = await fetchWithJwt(IMAGEN_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: fullPrompt }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.imageUrl) {
        setImageUrl(data.imageUrl);
        setDebug({ success: true, imageUrl: data.imageUrl, prompt: fullPrompt });
      } else {
        throw new Error(data?.error || 'Failed to generate image');
      }
    } catch (e: any) {
      let errorDetails: any = {
        message: e?.message || 'Failed to generate image',
        stack: e?.stack || '',
      };
      
      if (e?.response) {
        try {
          const data = await e.response.json?.() || await e.response.text?.();
          errorDetails.response = data;
        } catch {}
      } else if (e?.data) {
        errorDetails.response = e.data;
      }
      
      setError(errorDetails.message);
      setDebug({ error: errorDetails });
    }
    
    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>
        Image Generator Test
      </Text>
      <Text style={styles.subtitle}>
        Using Google Imagen 4 via readily-imagen.deno.dev
      </Text>
      
      <TextInput
        style={styles.input}
        placeholder="Enter your prompt (e.g., a cat reading a book)"
        value={prompt}
        onChangeText={setPrompt}
        multiline
      />
      
      <Button
        title={loading ? "Generating..." : "Generate Image"}
        onPress={handleGenerateImage}
        disabled={loading || !prompt.trim()}
      />
      
      {loading && <ActivityIndicator size="large" style={styles.loader} />}
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          {debug?.error && (
            <ScrollView style={styles.debugBox}>
              <Text selectable style={styles.debugText}>
                {JSON.stringify(debug.error, null, 2)}
              </Text>
            </ScrollView>
          )}
        </View>
      )}
      
      {imageUrl && (
        <View style={styles.imageContainer}>
          <Text style={styles.subheading}>Generated Image</Text>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
          />
          <Text selectable style={styles.urlText}>
            Image URL: {imageUrl}
          </Text>
        </View>
      )}
      
      {debug && (
        <View style={styles.debugContainer}>
          <Text style={styles.subheading}>Debug Info</Text>
          <ScrollView style={styles.debugBox}>
            <Text selectable style={styles.debugText}>
              {JSON.stringify(debug, null, 2)}
            </Text>
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
    backgroundColor: "#fafcff",
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#34495e",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#7f8c8d",
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#fff",
    minHeight: 80,
    textAlignVertical: "top",
  },
  loader: {
    marginTop: 20,
  },
  errorContainer: {
    marginTop: 16,
  },
  errorText: {
    color: 'red',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  imageContainer: {
    marginTop: 20,
  },
  subheading: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#2d3436",
  },
  image: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#f4f4f4",
  },
  urlText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  debugContainer: {
    marginTop: 20,
  },
  debugBox: {
    backgroundColor: "#23272f",
    borderRadius: 8,
    padding: 12,
    maxHeight: 200,
  },
  debugText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "monospace",
  },
});