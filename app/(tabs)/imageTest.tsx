import { getCurrentUser } from "@/lib/appwrite";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Button,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const IMAGEN_FUNCTION_URL = SUPABASE_URL && SUPABASE_ANON_KEY
  ? `${SUPABASE_URL}/functions/v1/imagen`
  : '';

type User = {
  $id: string;
  name?: string;
  email?: string;
};

type DebugInfo = any;

// Animated style guide, can be customized
const ANIMATED_STYLE_PROMPT = "Generate an image in an animated, cartoon, or illustration style. The image should not contain any text or words—just a pure image, no writing, no letters, no numbers.";

export default function ImagenGeneratorScreen() {
  const [prompt, setPrompt] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [debug, setDebug] = useState<DebugInfo>(null);
  const [loading, setLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(true);

  // Fetch Appwrite user info on mount
  useEffect(() => {
    let mounted = true;
    async function fetchUser() {
      setUserLoading(true);
      const u = await getCurrentUser();
      if (mounted) setUser(u);
      setUserLoading(false);
    }
    fetchUser();
    return () => {
      mounted = false;
    };
  }, []);

  const handleGenerateImage = async () => {
    if (!SUPABASE_ANON_KEY || !SUPABASE_URL) {
      setDebug({ error: 'Missing Supabase environment variables.' });
      return;
    }
    setLoading(true);
    setImageUrl(null);
    setDebug(null);
    try {
      // Add the style instruction to the user's prompt
      const fullPrompt = `${ANIMATED_STYLE_PROMPT}${prompt.trim()}`;
      const res = await fetch(IMAGEN_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ prompt: fullPrompt, userId: user?.$id }),
      });

      const data = await res.json();

      setDebug({
        status: res.status,
        response: data,
      });

      if (res.ok && data.imageUrl) {
        setImageUrl(data.imageUrl);
      } else {
        setImageUrl(null);
      }
    } catch (e: any) {
      setDebug({ error: e?.message || String(e) });
      setImageUrl(null);
    }
    setLoading(false);
  };

  if (userLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" />
        <Text>Loading user info...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={{ color: "#e74c3c" }}>
          You must be logged in to generate images.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>
        Generate Animated Image (Google Imagen 4 via Vertex AI)
      </Text>
      <Text style={styles.userLabel}>
        User: {user.name || user.email || user.$id}
      </Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your prompt (e.g., a cat reading a book)"
        value={prompt}
        onChangeText={setPrompt}
      />
      <Button
        title={loading ? "Generating..." : "Generate Animated Image"}
        onPress={handleGenerateImage}
        disabled={loading || !prompt.trim()}
      />

      {imageUrl && (
        <>
          <Text style={styles.subheading}>Generated Image</Text>
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
          />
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
  userLabel: {
    fontSize: 14,
    color: "#888",
    marginBottom: 8,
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
