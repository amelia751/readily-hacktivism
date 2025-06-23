import SmartDictionary from '@/components/smartDictionary';
import { databases } from '@/lib/appwrite';
import { processSentence } from '@/utils/sentenceProcessor';
import { generateStoryAudio } from '@/utils/storyAudio';
import { generateStoryImage } from '@/utils/storyImage';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal as RNModal, SafeAreaView, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';

const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_C0LLECTION_ID;
const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

const TOKENS_PER_PAGE = 100;

// List of common punctuation in many languages
const PUNCTUATION_SET = new Set([
  '.', ',', '!', '?', ';', ':', '…', '—', '-', '–', '(', ')', '[', ']', '{', '}', '"', '\'', '“', '”', '‘', '’', '«', '»', '‹', '›', '„', '‟', '‚', '‛', '。', '，', '！', '？', '；', '：', '、', '《', '》', '〈', '〉', '「', '」', '『', '』', '【', '】', '〜', '·', '•', '‧', '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', '﹙', '﹚', '﹛', '﹜', '﹝', '﹞', '﹟', '﹠', '﹡', '﹢', '﹣', '﹤', '﹥', '﹦', '﹨', '﹩', '﹪', '﹫', '￥', '€', '£', '¥', '₩', '₽', '₺', '₪', '₫', '₴', '₦', '₲', '₵', '₡', '₢', '₠', '₣', '₤', '₧', '₨', '₯', '₰', '₱', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '₹', '₠', '₡', '₢', '₣', '₤', '₥', '₦', '₧', '₨', '₩', '₪', '₫', '₭', '₮', '₯', '₰', '₱', '₲', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '¡', '¿', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*', '_', '=', '+', '<', '>', '~', '`'
]);

function flattenTokens(sentences: any[]) {
  // Returns [{token, sentenceIdx, tokenIdx, type, key}]
  const result: any[] = [];
  let tokenCount = 0;
  sentences.forEach((item, sentenceIdx) => {
    if (item.type === 'sentence' && Array.isArray(item.tokens)) {
      item.tokens.forEach((token: string, tokenIdx: number) => {
        result.push({ token, sentenceIdx, tokenIdx, type: 'sentence', key: `s${sentenceIdx}-t${tokenIdx}` });
        tokenCount++;
      });
    } else if (item.type === 'linebreak') {
      result.push({ type: 'linebreak', key: `lb-${sentenceIdx}` });
    }
  });
  return result;
}

const StoryDetail = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [story, setStory] = useState<any>(null);
  const [sentences, setSentences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLabel, setAudioLabel] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [page, setPage] = useState(0);
  const [audioSheetVisible, setAudioSheetVisible] = useState(false);
  const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
  const audioStatus = useAudioPlayerStatus(player);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        // 1. Fetch story
        const storyDoc = await databases.getDocument(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_STORY_COLLECTION_ID!,
          id as string
        );
        if (cancelled) return;
        let updatedFields: any = {};
        // 2. Query all sentences from DB if stored separately (simulate here as storyDoc.sentences)
        let allSentences = storyDoc.sentences || [];
        // 3. Check for missing name/description and generate if needed
        if (!storyDoc.name && storyDoc.description) {
          // Optionally, generate a name from description (implement if you have a utility)
          // const generatedName = await generateStoryName(storyDoc.description, storyDoc.language);
          // updatedFields.name = generatedName;
        }
        if (!storyDoc.description && storyDoc.story) {
          // Optionally, generate a description from story (implement if you have a utility)
          // const generatedDesc = await generateStoryDescription(storyDoc.story, storyDoc.language);
          // updatedFields.description = generatedDesc;
        }
        // 4. Check for sentences/tokens
        let processedSentences = allSentences;
        let needsSentenceProcessing = false;
        if (!processedSentences.length || processedSentences.some((s: any) => !s.tokens)) {
          needsSentenceProcessing = true;
          processedSentences = await Promise.all(
            (allSentences).map(async (sentence: string, i: number) => {
              if (!sentence.trim()) return { type: 'linebreak', key: `lb-${i}` };
              try {
                const processed = await processSentence({
                  sentence,
                  language: storyDoc.language,
                  current_instruct: storyDoc.current_instruct || storyDoc.language,
                });
                return { type: 'sentence', ...processed, key: `s-${i}` };
              } catch (err: any) {
                return { type: 'error', error: err?.message || 'Failed to process sentence', sentence, key: `e-${i}` };
              }
            })
          );
          // Save processed sentences to DB immediately
          updatedFields.sentences = allSentences;
        }
        setSentences(processedSentences);
        // 5. Check for image
        let imgUrl = null;
        if (storyDoc.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID) {
          imgUrl = `${APPWRITE_PUBLIC_ENDPOINT}/storage/buckets/${APPWRITE_STORY_IMAGE_BUCKET_ID}/files/${storyDoc.imageID}/view?project=${APPWRITE_PROJECT_ID}`;
        } else if (!storyDoc.imageID) {
          try {
            const image = await generateStoryImage(storyDoc.description || storyDoc.story || '');
            imgUrl = image.fileUrl;
            updatedFields.imageID = image.imageID;
          } catch (err) {}
        }
        setImageUrl(imgUrl);
        // 6. Check for audio
        let audioUriVal = null, audioLabelVal = null, audioNameVal = null;
        if (storyDoc.audioID && storyDoc.voice && storyDoc.language) {
          // Assume audio is already uploaded and can be constructed
        } else if (storyDoc.story && storyDoc.language) {
          try {
            const audio = await generateStoryAudio(storyDoc.story, storyDoc.language);
            audioUriVal = audio.audioUri;
            audioLabelVal = audio.voiceLabel;
            audioNameVal = audio.voiceName;
            updatedFields.audioID = audio.audioID;
            updatedFields.voice = audio.voiceLabel;
          } catch (err) {}
        }
        setAudioUri(audioUriVal);
        setAudioLabel(audioLabelVal);
        setAudioName(audioNameVal);
        // 7. Save all updated fields to DB at once if any
        if (Object.keys(updatedFields).length > 0) {
          await databases.updateDocument(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_STORY_COLLECTION_ID!,
            id as string,
            updatedFields
          );
        }
        setStory({ ...storyDoc, ...updatedFields });
      } catch (err: any) {
        setError(err?.message || 'Failed to load story.');
      } finally {
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Pagination logic
  const flatTokens = flattenTokens(sentences);
  const totalPages = Math.max(1, Math.ceil(flatTokens.filter(t => t.type === 'sentence').length / TOKENS_PER_PAGE));
  const pageTokens = [];
  let count = 0;
  for (let i = 0; i < flatTokens.length; i++) {
    if (flatTokens[i].type === 'sentence') {
      if (count >= page * TOKENS_PER_PAGE && count < (page + 1) * TOKENS_PER_PAGE) {
        pageTokens.push(flatTokens[i]);
      }
      count++;
    } else {
      // Always include linebreaks
      pageTokens.push(flatTokens[i]);
    }
    if (count >= (page + 1) * TOKENS_PER_PAGE) break;
  }

  if (loading) {
    return <View className="flex-1 justify-center items-center bg-white"><ActivityIndicator size="large" color="#6366f1" /></View>;
  }
  if (error) {
    return <View className="flex-1 justify-center items-center bg-white"><Text className="text-red-500">{error}</Text></View>;
  }
  if (!story) {
    return <View className="flex-1 justify-center items-center bg-white"><Text>No story found.</Text></View>;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, paddingBottom: 0 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="chevron-back" size={28} color="#222" />
        </TouchableOpacity>
        <Image source={require('@/assets/features/mini-stories.png')} style={{ width: 32, height: 32, marginRight: 10 }} />
        <Text style={{ fontWeight: 'bold', fontSize: 18, flex: 1 }}>Mini Story</Text>
        <TouchableOpacity style={{ marginLeft: 8 }}>
          <Ionicons name="menu" size={28} color="#222" />
        </TouchableOpacity>
      </View>
      {/* Story Card */}
      <View style={{ backgroundColor: '#fff', borderRadius: 18, margin: 16, marginTop: 8, padding: 18, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          {imageUrl && (
            <Image source={{ uri: imageUrl }} style={{ width: 70, height: 70, borderRadius: 12, marginRight: 14 }} resizeMode="cover" />
          )}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <View style={{ backgroundColor: '#6366f1', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginRight: 8 }}>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>{story.level ? story.level : 'B1'}</Text>
              </View>
              <Text style={{ fontWeight: 'bold', fontSize: 20 }}>{story.name || 'Untitled'}</Text>
            </View>
            <Text style={{ color: '#666', fontSize: 13 }}>{story.description}</Text>
          </View>
          {/* Sound and Edit buttons */}
          <TouchableOpacity onPress={() => setAudioSheetVisible(true)} style={{ marginLeft: 10 }}>
            <Ionicons name="volume-high" size={28} color="#6366f1" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { /* TODO: edit logic */ }} style={{ marginLeft: 10 }}>
            <Ionicons name="create-outline" size={26} color="#6366f1" />
          </TouchableOpacity>
        </View>
        {/* Translation toggle */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 2 }}>
          <Text style={{ fontSize: 15, color: '#222', marginRight: 10 }}>Translation</Text>
          <Switch value={showTranslation} onValueChange={setShowTranslation} />
        </View>
      </View>
      {/* Tokens paginated */}
      <ScrollView style={{ flex: 1, marginHorizontal: 16 }} contentContainerStyle={{ paddingBottom: 80 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          {pageTokens.map((item, idx) => {
            if (item.type === 'linebreak') {
              return <View key={item.key} style={{ width: '100%', height: 16 }} />;
            }
            // If token is punctuation, render as plain text
            if (PUNCTUATION_SET.has(item.token)) {
              return (
                <Text key={item.key} style={{ marginRight: 4, marginBottom: 4, fontSize: 17, color: '#222' }}>{item.token}</Text>
              );
            }
            return (
              <View key={item.key} style={{ marginRight: 4, marginBottom: 4 }}>
                <SmartDictionary word={item.token} />
              </View>
            );
          })}
        </View>
      </ScrollView>
      {/* Pagination controls */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#eee' }}>
        <TouchableOpacity
          onPress={() => setPage(p => Math.max(0, p - 1))}
          disabled={page === 0}
          style={{ opacity: page === 0 ? 0.5 : 1, flexDirection: 'row', alignItems: 'center', marginRight: 16 }}
        >
          <Ionicons name="chevron-back" size={20} color={page === 0 ? '#ccc' : '#6366f1'} />
          <Text style={{ color: page === 0 ? '#ccc' : '#6366f1', fontWeight: 'bold', fontSize: 16 }}>Previous</Text>
        </TouchableOpacity>
        <Text style={{ color: '#222', fontSize: 16, marginHorizontal: 8 }}>Page {page + 1} of {totalPages}</Text>
        <TouchableOpacity
          onPress={() => setPage(p => Math.min(totalPages - 1, p + 1))}
          disabled={page === totalPages - 1}
          style={{ opacity: page === totalPages - 1 ? 0.5 : 1, flexDirection: 'row', alignItems: 'center', marginLeft: 16 }}
        >
          <Text style={{ color: page === totalPages - 1 ? '#ccc' : '#6366f1', fontWeight: 'bold', fontSize: 16, marginRight: 2 }}>Next</Text>
          <Ionicons name="chevron-forward" size={20} color={page === totalPages - 1 ? '#ccc' : '#6366f1'} />
        </TouchableOpacity>
      </View>
      {/* Audio ActionSheet/Modal */}
      <RNModal
        visible={audioSheetVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAudioSheetVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.15)' }}>
          <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 18, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>{story.name || 'Audio'}</Text>
            {/* Audio controls */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 12 }}>
              <TouchableOpacity
                onPress={async () => {
                  if (audioStatus?.playing) {
                    await player.pause();
                  } else {
                    await player.play();
                  }
                }}
                style={{ marginHorizontal: 16 }}
                disabled={!audioUri}
              >
                <Ionicons name={audioStatus?.playing ? 'pause' : 'play'} size={38} color="#6366f1" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  await player.seekTo(0);
                  await player.pause();
                }}
                style={{ marginHorizontal: 16 }}
                disabled={!audioUri}
              >
                <Ionicons name="stop" size={32} color="#6366f1" />
              </TouchableOpacity>
            </View>
            {/* Progress bar and time */}
            <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 8 }}>
              <Text style={{ color: '#888', fontSize: 13, width: 48 }}>{audioStatus?.positionMillis ? (audioStatus.positionMillis / 1000).toFixed(0).padStart(2, '0') : '00:00'}</Text>
              <View style={{ flex: 1, height: 4, backgroundColor: '#eee', borderRadius: 2, marginHorizontal: 8 }}>
                <View style={{ width: `${audioStatus && audioStatus.durationMillis ? (audioStatus.positionMillis / audioStatus.durationMillis) * 100 : 0}%`, height: 4, backgroundColor: '#6366f1', borderRadius: 2 }} />
              </View>
              <Text style={{ color: '#888', fontSize: 13, width: 48, textAlign: 'right' }}>{audioStatus?.durationMillis ? (audioStatus.durationMillis / 1000).toFixed(0).padStart(2, '0') : '00:00'}</Text>
            </View>
            <TouchableOpacity onPress={() => setAudioSheetVisible(false)} style={{ position: 'absolute', right: 18, top: 18 }}>
              <Ionicons name="close" size={28} color="#222" />
            </TouchableOpacity>
          </View>
        </View>
      </RNModal>
    </SafeAreaView>
  );
};

export default StoryDetail; 