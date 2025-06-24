import SmartDictionary from '@/components/smartDictionary';
import { databases } from '@/lib/appwrite';
import { processSentence } from '@/utils/sentenceProcessor';
import { generateStoryAudio } from '@/utils/storyAudio';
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
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-2 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="chevron-back" size={28} color="#222" />
        </TouchableOpacity>
        <Image source={require('@/assets/features/mini-stories.png')} className="w-8 h-8 mr-2" />
        <Text className="font-bold text-lg flex-1">Mini Story</Text>
        <TouchableOpacity className="ml-2">
          <Ionicons name="menu" size={28} color="#222" />
        </TouchableOpacity>
      </View>
      {/* Story Card */}
      <View className="bg-white rounded-2xl mx-4 mt-2 mb-2 p-5 shadow-sm" style={{ elevation: 2 }}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            className="w-full h-48 rounded-xl mb-4 bg-gray-100"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-48 rounded-xl mb-4 bg-gray-100 items-center justify-center">
            <Text className="text-gray-400 text-lg">Image coming soon</Text>
          </View>
        )}
        <View className="flex-row items-center mb-2">
          <View className="bg-indigo-600 rounded px-2 py-0.5 mr-2">
            <Text className="text-white font-bold text-base">{story.level ? story.level : 'B1'}</Text>
          </View>
          <Text className="font-bold text-lg text-gray-800">{story.name || 'Untitled'}</Text>
        </View>
        <Text className="text-gray-500 text-sm">{story.description}</Text>
        {/* Sound and Edit buttons */}
        <TouchableOpacity onPress={() => setAudioSheetVisible(true)} className="ml-2">
          <Ionicons name="volume-high" size={28} color="#6366f1" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { /* TODO: edit logic */ }} className="ml-2">
          <Ionicons name="create-outline" size={26} color="#6366f1" />
        </TouchableOpacity>
      </View>
      {/* Translation toggle */}
      <View className="flex-row items-center mt-2 mb-1">
        <Text className="text-[15px] text-gray-900 mr-2">Translation</Text>
        <Switch value={showTranslation} onValueChange={setShowTranslation} />
      </View>
      {/* Tokens paginated */}
      <ScrollView className="flex-1 mx-4" contentContainerStyle={{ paddingBottom: 80 }}>
        <View className="flex-row flex-wrap items-start">
          {pageTokens.map((item, idx) => {
            if (item.type === 'linebreak') {
              return <View key={item.key} className="w-full h-4" />;
            }
            // If token is punctuation, render as plain text
            if (PUNCTUATION_SET.has(item.token)) {
              return (
                <Text key={item.key} className="mr-1 mb-1 text-[17px] text-gray-900">{item.token}</Text>
              );
            }
            return (
              <View key={item.key} className="mr-1 mb-1">
                <SmartDictionary word={item.token} />
              </View>
            );
          })}
        </View>
      </ScrollView>
      {/* Pagination controls */}
      <View className="flex-row items-center justify-center py-3 bg-white border-t border-gray-200">
        <TouchableOpacity
          onPress={() => setPage(p => Math.max(0, p - 1))}
          disabled={page === 0}
          className={`flex-row items-center mr-4 ${page === 0 ? 'opacity-50' : ''}`}
        >
          <Ionicons name="chevron-back" size={20} color={page === 0 ? '#ccc' : '#6366f1'} />
          <Text className={`font-bold text-base ${page === 0 ? 'text-gray-300' : 'text-indigo-600'}`}>Previous</Text>
        </TouchableOpacity>
        <Text className="text-base text-gray-900 mx-2">Page {page + 1} of {totalPages}</Text>
        <TouchableOpacity
          onPress={() => setPage(p => Math.min(totalPages - 1, p + 1))}
          disabled={page === totalPages - 1}
          className={`flex-row items-center ml-4 ${page === totalPages - 1 ? 'opacity-50' : ''}`}
        >
          <Text className={`font-bold text-base mr-1 ${page === totalPages - 1 ? 'text-gray-300' : 'text-indigo-600'}`}>Next</Text>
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
        <View className="flex-1 justify-end bg-black/15">
          <View className="bg-white rounded-t-2xl p-5 items-center shadow-md">
            <Text className="font-bold text-lg mb-2">{story.name || 'Audio'}</Text>
            {/* Audio controls */}
            <View className="flex-row items-center my-3">
              <TouchableOpacity
                onPress={async () => {
                  if (audioStatus?.playing) {
                    await player.pause();
                  } else {
                    await player.play();
                  }
                }}
                className="mx-4"
                disabled={!audioUri}
              >
                <Ionicons name={audioStatus?.playing ? 'pause' : 'play'} size={38} color="#6366f1" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={async () => {
                  await player.seekTo(0);
                  await player.pause();
                }}
                className="mx-4"
                disabled={!audioUri}
              >
                <Ionicons name="stop" size={32} color="#6366f1" />
              </TouchableOpacity>
            </View>
            {/* Progress bar and time */}
            <View className="flex-row items-center w-full mt-2">
              <Text className="text-gray-500 text-xs w-12">{audioStatus?.positionMillis ? ((audioStatus.positionMillis / 1000).toFixed(0).padStart(2, '0')) : '00:00'}</Text>
              <View className="flex-1 h-1 bg-gray-200 rounded mx-2 overflow-hidden">
                <View style={{ width: `${audioStatus?.durationMillis ? (audioStatus.positionMillis ?? 0) / (audioStatus.durationMillis || 1) * 100 : 0}%` }} className="h-1 bg-indigo-600 rounded" />
              </View>
              <Text className="text-gray-500 text-xs w-12 text-right">{audioStatus?.durationMillis ? ((audioStatus.durationMillis / 1000).toFixed(0).padStart(2, '0')) : '00:00'}</Text>
            </View>
            <Text className="text-xs text-gray-500">
              {audioStatus?.positionMillis !== undefined && audioStatus?.durationMillis !== undefined
                ? `${Math.floor((audioStatus.positionMillis ?? 0) / 1000)} / ${Math.floor((audioStatus.durationMillis ?? 0) / 1000)}s`
                : ''}
            </Text>
            <TouchableOpacity onPress={() => setAudioSheetVisible(false)} className="absolute right-5 top-5">
              <Ionicons name="close" size={28} color="#222" />
            </TouchableOpacity>
          </View>
        </View>
      </RNModal>
    </SafeAreaView>
  );
};

export default StoryDetail; 