import { LEVELS } from '@/constants/levels';
import { databases, getDictionaryEntries, storage } from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { storyCache } from '@/lib/redis';
import { useDictionaryStore } from '@/store/useDictionaryStore';
import { useStorySettingsStore } from '@/store/useStorySettingsStore';
import { SmartToken } from '@/utils/smartToken';
import { generateStoryAudio, retrieveStoryAudio } from '@/utils/storyAudio';
import { processSentence } from '@/utils/storySentence';
import { CalculatedTokenData, getCurrentUserId, prefetchStoryTokens } from '@/utils/tokenTracking';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Image, LayoutAnimation, Modal, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { height } = Dimensions.get('window');

const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID;
const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

// Helper function to get authenticated image URL
const getAuthenticatedImageUrl = (imageID: string) => {
  try {
    if (!APPWRITE_STORY_IMAGE_BUCKET_ID || !imageID) {
      return null;
    }
    
    // Use Appwrite's storage.getFileView() method for authenticated access
    return storage.getFileView(APPWRITE_STORY_IMAGE_BUCKET_ID, imageID).toString();
  } catch (error) {
    console.error('Error getting authenticated image URL:', error);
    return null;
  }
};



// List of common punctuation in many languages
const PUNCTUATION_SET = new Set([
  '.', ',', '!', '?', ';', ':', '…', '—', '-', '–', '(', ')', '[', ']', '{', '}', '"', '\'', '“', '”', '‘', '’', '«', '»', '‹', '›', '„', '‟', '‚', '‛', '。', '，', '！', '？', '；', '：', '、', '《', '》', '〈', '〉', '「', '」', '『', '』', '【', '】', '〜', '·', '•', '‧', '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', '﹙', '﹚', '﹛', '﹜', '﹝', '﹞', '﹟', '﹠', '﹡', '﹢', '﹣', '﹤', '﹥', '﹦', '﹨', '﹩', '﹪', '﹫', '￥', '€', '£', '¥', '₩', '₽', '₺', '₪', '₫', '₴', '₦', '₲', '₵', '₡', '₢', '₠', '₣', '₤', '₧', '₨', '₯', '₰', '₱', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '₹', '₠', '₡', '₢', '₣', '₤', '₥', '₦', '₧', '₨', '₩', '₪', '₫', '₭', '₮', '₯', '₰', '₱', '₲', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '¡', '¿', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*', '_', '=', '+', '<', '>', '~', '`'
]);

interface HighlightSettings {
  newWords: boolean;
  learningWords: boolean;
}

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

const FONT_OPTIONS = [
  { label: 'System', value: 'System' },
  { label: 'Helvetica', value: 'Helvetica' },
  { label: 'Times New Roman', value: 'Times New Roman' },
  { label: 'Georgia', value: 'Georgia' },
  { label: 'Courier New', value: 'Courier New' },
  { label: 'Arial', value: 'Arial' },
  { label: 'Verdana', value: 'Verdana' },
];

// Function to extract all unique tokens from story sentences
function extractStoryTokens(sentences: any[]): string[] {
  const tokens = new Set<string>();
  
  sentences.forEach(sentence => {
    if (sentence.type === 'sentence') {
      // Extract from tokens array
      if (Array.isArray(sentence.tokens)) {
        sentence.tokens.forEach((token: string) => {
          if (token && token.trim()) {
            tokens.add(token.trim());
          }
        });
      }
      
      // Also extract from sentence text as fallback for common words
      if (sentence.text) {
        // Simple Chinese character extraction for missing tokens
        const chineseChars = sentence.text.match(/[\u4e00-\u9fff]+/g);
        if (chineseChars) {
          chineseChars.forEach((char: string) => {
            if (char.length <= 4) { // Only add short words/characters
              tokens.add(char);
            }
          });
        }
      }
    }
  });
  
  return Array.from(tokens);
}

const ReadStory = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  
  // Fetch course data for current_instruct
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';

  // Story Settings Store - replaces individual state variables
  const {
    // Settings values
    fontFamily,
    fontSize,
    lineSpacing,
    showTranslation,
    highlightNewWords,
    highlightLearningWords,
    autoPlayAudio,
    audioPlaybackSpeed,
    nightMode,
    pageTransition,
    tokensPerPage,
    autoAdvancePage,
    trackReadingTime,
    // Actions
    setFontFamily,
    increaseFontSize,
    decreaseFontSize,
    setLineSpacing,
    toggleTranslation,
    setHighlightNewWords,
    setHighlightLearningWords,
    setAutoPlayAudio,
    setAudioPlaybackSpeed,
    toggleNightMode,
    setPageTransition,
    setTokensPerPage,
    setAutoAdvancePage,
    resetToDefaults,
    getOptimalSettings,
  } = useStorySettingsStore();

  // Add user ID state for token tracking
  const [userId, setUserId] = useState<string>('');
  const [recentTokenClicks, setRecentTokenClicks] = useState<CalculatedTokenData[]>([]);

  const [story, setStory] = useState<any>(null);
  const [sentences, setSentences] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLabel, setAudioLabel] = useState<string | null>(null);
  const [audioName, setAudioName] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [totalTime] = useState('02:30');
  const [settingsActive, setSettingsActive] = useState(false);
  const [settingsView, setSettingsView] = useState<'main' | 'font' | 'reading' | 'audio' | 'display'>('main');
  
  // Separate audio states for story audio button
  const [storyAudioUri, setStoryAudioUri] = useState<string | null>(null);
  const [storyAudioLoading, setStoryAudioLoading] = useState(false);
  const [storyAudioError, setStoryAudioError] = useState<string | null>(null);
  const [shouldPlayStoryAudio, setShouldPlayStoryAudio] = useState(false);
  
  // Translation states for story header
  const [translatedName, setTranslatedName] = useState<string | null>(null);
  const [translatedDescription, setTranslatedDescription] = useState<string | null>(null);
  const [headerTranslationCache, setHeaderTranslationCache] = useState<Map<string, string>>(new Map());

  // Reading progress tracking
  const [readingStartTime, setReadingStartTime] = useState<number | null>(null);
  const [totalReadingTime, setTotalReadingTime] = useState(0);

  // Add translation animation with better timing and scale
  const translationOpacity = useRef(new Animated.Value(showTranslation ? 1 : 0)).current;
  const translationScale = useRef(new Animated.Value(showTranslation ? 1 : 0.95)).current;

  // Sync translation opacity with showTranslation state
  useEffect(() => {
    translationOpacity.setValue(showTranslation ? 1 : 0);
    translationScale.setValue(showTranslation ? 1 : 0.95);
  }, [showTranslation, translationOpacity, translationScale]);

  // Helper function to determine font size based on language
  const getStoryFontSizes = (language: string) => {
    // Languages with shorter tokens (keep current size)
    const shortTokenLanguages = ['zh-CN', 'ja', 'ko', 'th', 'zh', 'zh-TW'];
    const isShortToken = shortTokenLanguages.includes(language);
    
    return {
      nameClass: isShortToken ? 'text-xl' : 'text-lg', // xl for short token, lg for others
      descriptionClass: isShortToken ? 'text-lg' : 'text-base' // lg for short token, base for others
    };
  };

  const removeTrailingPunctuation = (text: string) => {
    return text.replace(/[.!?。！？]*$/, '');
  };

  const audioPlayerAnim = useRef(new Animated.Value(0)).current;

  const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
  const audioStatus = useAudioPlayerStatus(player);
  
  // Separate audio player for story audio button
  const storyPlayer = useAudioPlayer(storyAudioUri ? { uri: storyAudioUri } : undefined);
  const storyAudioStatus = useAudioPlayerStatus(storyPlayer);

  // Get current user ID for token tracking
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const id = await getCurrentUserId();
        setUserId(id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
      }
    };

    loadUserId();
  }, []);

  // Handle token click callback for learning progress
  const handleTokenClickCallback = (tokenData: CalculatedTokenData) => {
    setRecentTokenClicks(prev => [tokenData, ...prev.slice(0, 9)]); // Keep last 10 clicks
    console.log('Token learning progress:', tokenData);
  };

  // Handle story audio playback when URI is set
  useEffect(() => {
    if (storyAudioUri && shouldPlayStoryAudio && storyPlayer) {
      const playAudio = async () => {
        try {
          await storyPlayer.play();
          setShouldPlayStoryAudio(false);
        } catch (error) {
          console.error('Error playing story audio:', error);
          setStoryAudioError('Failed to play audio');
          setShouldPlayStoryAudio(false);
        }
      };
      
      // Small delay to ensure player is ready
      const timer = setTimeout(playAudio, 200);
      return () => clearTimeout(timer);
    }
  }, [storyAudioUri, shouldPlayStoryAudio, storyPlayer]);

  // Handle translation when toggle changes
  useEffect(() => {
    if (showTranslation && current_instruct && story) {
      translateStoryHeader();
    } else {
      setTranslatedName(null);
      setTranslatedDescription(null);
    }
  }, [showTranslation, current_instruct, story]);

  const handleSkipBack = async () => {
    if (storyPlayer && storyAudioStatus?.currentTime !== undefined) {
      const newTime = Math.max(0, storyAudioStatus.currentTime - 5);
      await storyPlayer.seekTo(newTime);
    }
  };

  const handleSkipForward = async () => {
    if (storyPlayer && storyAudioStatus?.currentTime !== undefined && storyAudioStatus?.duration !== undefined) {
      const newTime = Math.min(storyAudioStatus.duration, storyAudioStatus.currentTime + 5);
      await storyPlayer.seekTo(newTime);
    }
  };

  const handleProgressBarPress = async (event: any) => {
    if (!storyPlayer || !storyAudioStatus?.duration) return;
    
    const { locationX, target } = event.nativeEvent;
    
    // Measure the actual progress bar width
    target.measure((x: number, y: number, width: number) => {
      const percentage = Math.max(0, Math.min(1, locationX / width));
      const newTime = percentage * storyAudioStatus.duration!;
      storyPlayer.seekTo(newTime);
    });
  };

  const handleAudioButtonPress = () => {
    setShowAudioPlayer(!showAudioPlayer);
    Animated.timing(audioPlayerAnim, {
      toValue: showAudioPlayer ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const handleCloseAudioPlayer = () => {
    setShowAudioPlayer(false);
    Animated.timing(audioPlayerAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSettingsPress = () => {
    setShowSettingsModal(true);
  };

  const handleStoryAudioPlay = async () => {
    if (!story?.audioID || story.audioID === "unavailable") {
      setStoryAudioError('No audio available for this story');
      return;
    }

    if (storyAudioStatus?.playing) {
      await storyPlayer.pause();
      return;
    }

    if (storyAudioUri) {
      await storyPlayer.play();
      return;
    }

    setStoryAudioLoading(true);
    setStoryAudioError(null);

    try {
      const { audioUri } = await retrieveStoryAudio(story.audioID);
      if (audioUri) {
        setStoryAudioUri(audioUri);
        setShouldPlayStoryAudio(true); // Set flag to play when URI is ready
      } else {
        setStoryAudioError('Failed to retrieve audio');
      }
    } catch (error: any) {
      console.error('Error retrieving story audio:', error);
      setStoryAudioError(error?.message || 'Failed to load audio');
    } finally {
      setStoryAudioLoading(false);
    }
  };

  // Function to translate story header content (optimized with caching)
  const translateStoryHeader = async () => {
    if (!current_instruct || !story) return;

    try {
      // Check cache first
      const nameCacheKey = story.name ? `${story.language}-${story.name}-${current_instruct}` : null;
      const descCacheKey = story.description ? `${story.language}-${story.description}-${current_instruct}` : null;
      
      let nameFromCache = false;
      let descFromCache = false;
      
      if (nameCacheKey && headerTranslationCache.has(nameCacheKey)) {
        setTranslatedName(headerTranslationCache.get(nameCacheKey)!);
        nameFromCache = true;
      }
      
      if (descCacheKey && headerTranslationCache.has(descCacheKey)) {
        setTranslatedDescription(headerTranslationCache.get(descCacheKey)!);
        descFromCache = true;
      }
      
      // If both are cached, no need to make database calls
      if (nameFromCache && descFromCache) return;
      
      // Only process sentences that are not cached
      const translations = await Promise.all([
        // Translate name if not cached
        (!nameFromCache && story.name) ? processSentence({
          sentence: story.name,
          language: story.language,
        }).catch(error => {
          console.error('Error retrieving name translation:', error);
          return null;
        }) : Promise.resolve(null),
        
        // Translate description if not cached
        (!descFromCache && story.description) ? processSentence({
          sentence: story.description,
          language: story.language,
        }).catch(error => {
          console.error('Error retrieving description translation:', error);
          return null;
        }) : Promise.resolve(null)
      ]);

      const [nameProcessed, descProcessed] = translations;
      
      if (nameProcessed?.translations?.[current_instruct]) {
        const translation = nameProcessed.translations[current_instruct];
        setTranslatedName(translation);
        // Cache the result
        if (nameCacheKey) {
          setHeaderTranslationCache(prev => new Map(prev.set(nameCacheKey, translation)));
        }
      }
      
      if (descProcessed?.translations?.[current_instruct]) {
        const translation = descProcessed.translations[current_instruct];
        setTranslatedDescription(translation);
        // Cache the result
        if (descCacheKey) {
          setHeaderTranslationCache(prev => new Map(prev.set(descCacheKey, translation)));
        }
      }
    } catch (error) {
      console.error('Error translating story header:', error);
    }
  };

  const getLevelColor = (level: string) => {
    const colors: { [key: string]: string } = {
      'A1': '#10b981',
      'A2': '#3b82f6', 
      'B1': '#f59e0b',
      'B2': '#ef4444',
      'C1': '#8b5cf6',
      'C2': '#6b7280'
    };
    return colors[level] || '#4f46e5';
  };

  // Enhanced story loading with batch token prefetching
  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadStoryWithEnhancedCaching = async () => {
      try {
        // Try complete story cache first
        const completeStory = await storyCache.getStoryWithSentences(id as string);
        if (completeStory && completeStory.processedSentences && !cancelled) {
          console.log('🚀 [REDIS] Complete story found in cache, loading immediately');
          
          setStory(completeStory);
          setSentences(completeStory.processedSentences);
          
          // Set image URL if available
          if (completeStory.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID) {
            setImageUrl(getAuthenticatedImageUrl(completeStory.imageID));
          }

          // Handle audio
          if (completeStory.audioID && completeStory.voice && completeStory.language) {
            try {
              const { audioUri } = await retrieveStoryAudio(completeStory.audioID);
              setAudioUri(audioUri);
              setAudioLabel(completeStory.voice);
              setAudioName(completeStory.voice);
            } catch (err) {
              console.error('Failed to retrieve cached audio:', err);
            }
          }

          // 🚀 BATCH TOKEN PREFETCHING - Warm cache with all story tokens
          if (userId && current_learn && completeStory.processedSentences) {
            const storyTokens = extractStoryTokens(completeStory.processedSentences);
            if (storyTokens.length > 0) {
              console.log(`🎯 [PREFETCH] Starting batch prefetch for ${storyTokens.length} story tokens`);
              prefetchStoryTokens(userId, current_learn, storyTokens).catch(error => {
                console.error('Story token prefetch failed:', error);
              });
            }
          }

          setLoading(false);
          return;
        }

        // Try metadata cache next
        const metadata = await storyCache.getStoryMetadata(id as string);
        if (metadata && !cancelled) {
          await loadFromMetadataCache(metadata);
          setLoading(false);
          return;
        }

        // Fallback to database
        await loadFromDatabase();
        setLoading(false);
      } catch (error) {
        console.error('Error loading story:', error);
        if (!cancelled) {
          setError('Failed to load story. Please try again.');
          setLoading(false);
        }
      }
    };

    // Helper function to load from metadata cache
    const loadFromMetadataCache = async (metadata: any) => {
      try {
        // Set basic story info from metadata
        setStory(metadata);
        
        // Set image URL if available
        if (metadata.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID) {
          setImageUrl(getAuthenticatedImageUrl(metadata.imageID));
        }

        // Process sentences in background (not cached)
        console.log('⚙️ [PROCESSING] Processing sentences from metadata cache...');
        
        const allSentences = metadata.sentences || [];
        const processedSentences = await Promise.all(
          allSentences.map(async (sentence: string, i: number) => {
            if (!sentence.trim()) return { type: 'linebreak', key: `lb-${i}` };
            try {
              const processed = await processSentence({
                sentence,
                language: metadata.language,
              });
              return { type: 'sentence', ...processed, key: `s-${i}` };
            } catch (err: any) {
              return { type: 'error', error: err?.message || 'Failed to process sentence', sentence, key: `e-${i}` };
            }
          })
        );
        
        setSentences(processedSentences);

        // 🚀 BATCH TOKEN PREFETCHING - Warm cache with all story tokens
        if (userId && current_learn && processedSentences) {
          const storyTokens = extractStoryTokens(processedSentences);
          if (storyTokens.length > 0) {
            console.log(`🎯 [PREFETCH] Starting batch prefetch for ${storyTokens.length} story tokens from metadata`);
            prefetchStoryTokens(userId, current_learn, storyTokens).catch(error => {
              console.error('Story token prefetch failed:', error);
            });
          }
        }

        // Handle audio
        if (metadata.audioID && metadata.voice && metadata.language) {
          try {
            const { audioUri } = await retrieveStoryAudio(metadata.audioID);
            setAudioUri(audioUri);
            setAudioLabel(metadata.voice);
            setAudioName(metadata.voice);
          } catch (err) {
            console.error('Failed to retrieve audio for cached metadata:', err);
          }
        }

        // Cache the complete story with processed sentences
        const completeStoryData = {
          ...metadata,
          processedSentences,
        };
        
        // Cache complete story in background
        storyCache.setStoryWithSentences(id as string, completeStoryData).catch(error => {
          console.error('Failed to cache complete story after metadata load:', error);
        });
        
        console.log('✅ [REDIS] Story loaded from metadata cache and sentences processed');
      } catch (error) {
        console.error('Error loading from metadata cache:', error);
        throw error;
      }
    };

    // Helper function to load from database
    const loadFromDatabase = async () => {
      try {
        const storyDoc = await databases.getDocument(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_STORY_COLLECTION_ID!,
          id as string
        );
        
        if (cancelled) return;
        
        let updatedFields: any = {};
        let allSentences = storyDoc.sentences || [];
        
        // Cache story metadata immediately for faster future loads
        const metadataToCache = {
          $id: storyDoc.$id,
          name: storyDoc.name,
          description: storyDoc.description,
          language: storyDoc.language,
          level: storyDoc.level,
          imageID: storyDoc.imageID,
          audioID: storyDoc.audioID,
          voice: storyDoc.voice,
          sentences: allSentences,
          creator: storyDoc.creator,
          private: storyDoc.private,
          $createdAt: storyDoc.$createdAt,
          $updatedAt: storyDoc.$updatedAt,
        };
        
        // Cache metadata in background (don't wait)
        storyCache.setStoryMetadata(id as string, metadataToCache).catch(error => {
          console.error('Failed to cache story metadata:', error);
        });
        
        // Process sentences/tokens
        let processedSentences = allSentences;
        let needsSentenceProcessing = false;
        
        if (!processedSentences.length || processedSentences.some((s: any) => !s.tokens)) {
          needsSentenceProcessing = true;
          console.log('⚙️ [PROCESSING] Processing sentences for tokens...');
          
          processedSentences = await Promise.all(
            allSentences.map(async (sentence: string, i: number) => {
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
          updatedFields.sentences = allSentences;
        }
        
        setSentences(processedSentences);

        // 🚀 BATCH TOKEN PREFETCHING - Warm cache with all story tokens
        if (userId && current_learn && processedSentences) {
          const storyTokens = extractStoryTokens(processedSentences);
          if (storyTokens.length > 0) {
            console.log(`🎯 [PREFETCH] Starting batch prefetch for ${storyTokens.length} story tokens from database`);
            prefetchStoryTokens(userId, current_learn, storyTokens).catch(error => {
              console.error('Story token prefetch failed:', error);
            });
          }
        }
        
        // Handle image
        let imgUrl = null;
        if (storyDoc.imageID && APPWRITE_STORY_IMAGE_BUCKET_ID && APPWRITE_PROJECT_ID) {
          imgUrl = getAuthenticatedImageUrl(storyDoc.imageID);
        }
        setImageUrl(imgUrl);
        
        // Handle audio
        let audioUriVal = null, audioLabelVal = null, audioNameVal = null;
        
        // Check if audio is unavailable for B2+ levels or if audioID is explicitly set to unavailable
        const isB2OrHigher = storyDoc.level >= 3; // B2=3, C1=4, C2=5
        const isAudioUnavailable = storyDoc.audioID === "unavailable";
        
        if (storyDoc.audioID && storyDoc.audioID !== "unavailable" && storyDoc.voice && storyDoc.language) {
          try {
            const { audioUri } = await retrieveStoryAudio(storyDoc.audioID);
            audioUriVal = audioUri;
            audioLabelVal = storyDoc.voice;
            audioNameVal = storyDoc.voice;
          } catch (err) {
            console.error('Failed to retrieve existing audio:', err);
          }
        } else if (!isAudioUnavailable && !isB2OrHigher && storyDoc.story && storyDoc.language) {
          // Only generate audio for A1, A2, B1 levels (0, 1, 2) and when not explicitly unavailable
          try {
            const audio = await generateStoryAudio(storyDoc.story, storyDoc.language);
            audioUriVal = audio.audioUri;
            audioLabelVal = audio.voiceLabel;
            audioNameVal = audio.voiceName;
            updatedFields.audioID = audio.audioID;
            updatedFields.voice = audio.voiceLabel;
          } catch (err) {
            console.error('Failed to generate story audio:', err);
            // Set audioID to unavailable if generation fails
            updatedFields.audioID = "unavailable";
          }
        }
        
        setAudioUri(audioUriVal);
        setAudioLabel(audioLabelVal);
        setAudioName(audioNameVal);
        
        // Save updated fields to database if any
        if (Object.keys(updatedFields).length > 0) {
          await databases.updateDocument(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_STORY_COLLECTION_ID!,
            id as string,
            updatedFields
          );
        }
        
        const finalStoryData = { ...storyDoc, ...updatedFields };
        setStory(finalStoryData);
        
        // Cache the complete story data with processed sentences
        const completeStoryDataToCache = {
          ...finalStoryData,
          processedSentences,
        };
        
        // Cache both metadata and complete story in background
        Promise.all([
          storyCache.setStoryMetadata(id as string, {
            ...finalStoryData,
            processedSentences: undefined // Don't cache sentences in metadata
          }),
          storyCache.setStoryWithSentences(id as string, completeStoryDataToCache)
        ]).catch(error => {
          console.error('Failed to cache story data to Redis:', error);
        });
        
        console.log('✅ [DB] Story loaded from database and cached to Redis');
      } catch (error) {
        console.error('Error loading from database:', error);
        throw error;
      }
    };
    
    loadStoryWithEnhancedCaching();
    return () => { cancelled = true; };
  }, [id, userId, current_learn]); // Added userId and current_learn as dependencies

  // After loading story sentences:
  useEffect(() => {
    if (!sentences || !Array.isArray(sentences) || sentences.length === 0) return;
    const language = current_learn;
    // Find all tokens in sentences where tokens_translated === true
    const tokensToPrefetch = new Set<string>();
    sentences.forEach(sentence => {
      if (sentence.tokens_translated && Array.isArray(sentence.tokens)) {
        sentence.tokens.forEach((token: string) => {
          if (token && token.trim()) tokensToPrefetch.add(token.trim());
        });
      }
    });
    if (tokensToPrefetch.size === 0) return;

    // Batch fetch definitions and store in Zustand
    (async () => {
      const defs: any[] = [];
      await Promise.all(Array.from(tokensToPrefetch).map(async (token) => {
        const entries = await getDictionaryEntries({ language, term: token });
        if (entries && entries.length > 0) {
          // Store the full dictionary entry, including audio fields
          defs.push({ language, term: token, definition: entries[0] });
        }
      }));
      if (defs.length > 0) {
        useDictionaryStore.getState().setDefinitions(defs);
      }
    })();
  }, [sentences, current_learn]);

  // Pagination logic - IMPROVED: Screen-height aware sentence-based pagination
  const getSentenceBasedPagination = () => {
    const sentenceGroups: any[][] = [];
    let currentGroup: any[] = [];
    let currentHeight = 0;
    const screenHeight = height - 200; // Account for header, navigation, etc.
    const lineHeight = fontSize * lineSpacing;
    const translationLineHeight = 18; // Translation text line height
    const translationMargin = fontSize * 0.5; // Translation margin
    
    sentences.forEach((sentence, idx) => {
      if (sentence.type === 'sentence' && Array.isArray(sentence.tokens)) {
        // Calculate this sentence's height
        const tokensPerLine = Math.floor((Dimensions.get('window').width - 40) / (fontSize * 1.2)); // Rough estimate of tokens per line
        const estimatedLines = Math.ceil(sentence.tokens.length / tokensPerLine);
        const sentenceHeight = estimatedLines * lineHeight;
        const translationHeight = showTranslation ? (translationLineHeight + translationMargin) : 0;
        const totalSentenceHeight = sentenceHeight + translationHeight;
        
        // If adding this sentence would exceed the screen height and we have content
        if (currentHeight + totalSentenceHeight > screenHeight && currentGroup.length > 0) {
          // Finalize current group and start new one
          sentenceGroups.push([...currentGroup]);
          currentGroup = [sentence];
          currentHeight = totalSentenceHeight;
        } else {
          // Add sentence to current group
          currentGroup.push(sentence);
          currentHeight += totalSentenceHeight;
        }
      } else if (sentence.type === 'linebreak') {
        // Add linebreak height
        currentHeight += lineHeight * 0.7;
        currentGroup.push(sentence);
      }
    });
    
    // Add the last group if it has content
    if (currentGroup.length > 0) {
      sentenceGroups.push(currentGroup);
    }
    
    // Debug logging for pagination
    console.log(`📖 [PAGINATION] Screen-aware pagination:
- Screen height: ${screenHeight}px
- Line height: ${lineHeight}px
- Total sentences: ${sentences.filter(s => s.type === 'sentence').length}
- Total pages: ${sentenceGroups.length}
- Pages breakdown:`, sentenceGroups.map((group, i) => {
      const sentenceCount = group.filter(s => s.type === 'sentence').length;
      const tokenCount = group
        .filter(s => s.type === 'sentence')
        .reduce((sum, s) => sum + (s.tokens?.length || 0), 0);
      return `Page ${i + 1}: ${sentenceCount} sentences, ${tokenCount} tokens`;
    }).join('\n  '));
    
    return sentenceGroups;
  };
  
  const sentenceGroups = getSentenceBasedPagination();
  const totalPages = Math.max(1, sentenceGroups.length);
  const currentSentences = sentenceGroups[page] || [];
  
  // Calculate dynamic progress based on current page and total pages
  const currentProgress = totalPages > 0 ? ((page + 1) / totalPages) * 100 : 0;
  
  // Convert current sentences back to tokens for rendering
  const pageTokens: any[] = [];
  currentSentences.forEach(sentence => {
    if (sentence.type === 'sentence' && Array.isArray(sentence.tokens)) {
      sentence.tokens.forEach((token: string, tokenIdx: number) => {
        pageTokens.push({ 
          token, 
          sentenceIdx: sentences.indexOf(sentence), 
          tokenIdx, 
          type: 'sentence', 
          key: `s${sentences.indexOf(sentence)}-t${tokenIdx}` 
        });
      });
    } else if (sentence.type === 'linebreak') {
      pageTokens.push({ 
        type: 'linebreak', 
        key: `lb-${sentences.indexOf(sentence)}` 
      });
    }
  });

  // Group page tokens by sentences for translation display
  const groupTokensBySentences = (tokens: any[]) => {
    const grouped: any[] = [];
    let currentSentence: any = null;

    tokens.forEach(token => {
      if (token.type === 'linebreak') {
        if (currentSentence) {
          grouped.push(currentSentence);
          currentSentence = null;
        }
        grouped.push(token);
      } else if (token.type === 'sentence') {
        if (!currentSentence || currentSentence.sentenceIdx !== token.sentenceIdx) {
          // Start new sentence
          if (currentSentence) {
            grouped.push(currentSentence);
          }
          const originalSentence = sentences[token.sentenceIdx];
          currentSentence = {
            type: 'sentence_group',
            sentenceIdx: token.sentenceIdx,
            tokens: [token],
            translation: originalSentence?.translations?.[current_instruct] || null,
            key: `sentence-${token.sentenceIdx}`
          };
        } else {
          // Add token to current sentence
          currentSentence.tokens.push(token);
        }
      }
    });

    if (currentSentence) {
      grouped.push(currentSentence);
    }

    return grouped;
  };

  const groupedPageTokens = groupTokensBySentences(pageTokens);

  const renderSettingsModal = () => (
    <Modal
      visible={showSettingsModal}
      transparent
      animationType="slide"
      onRequestClose={() => {
        setShowSettingsModal(false);
        setSettingsView('main');
        setSettingsActive(false);
      }}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.settingsModal}>
          <View style={styles.settingsHeader}>
            {settingsView === 'font' ? (
              <TouchableOpacity onPress={() => setSettingsView('main')} style={{ marginRight: 12 }}>
                <ChevronLeft size={24} color="#111827" strokeWidth={2} />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 36 }} />
            )}
            <Text style={styles.settingsTitle}>{settingsView === 'main' ? 'Reader Settings' : 'Choose Font'}</Text>
            <TouchableOpacity onPress={() => { setShowSettingsModal(false); setSettingsActive(false); }}>
              <X size={24} color="#111827" strokeWidth={2} />
            </TouchableOpacity>
          </View>
          <View style={{ borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }} />
          {settingsView === 'main' ? (
            <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 }}>
              {/* Font row */}
              <TouchableOpacity
                onPress={() => setSettingsView('font')}
                style={{ flexDirection: 'row', alignItems: 'center', height: 48, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}
                activeOpacity={0.7}
              >
                <Text style={{ flex: 1, fontSize: 16, color: '#222', fontWeight: '500' }}>Font</Text>
                <Text style={{ fontSize: 16, color: '#222', marginRight: 8 }}>{fontFamily}</Text>
                <ChevronRight size={20} color="#bbb" />
              </TouchableOpacity>
              {/* Size row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 48, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
                <Text style={{ flex: 1, fontSize: 16, color: '#222', fontWeight: '500' }}>Size</Text>
                <TouchableOpacity onPress={decreaseFontSize} style={{ paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 20, color: '#9ca3af' }}>-</Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 16, color: '#222', marginHorizontal: 4 }}>{fontSize}pt</Text>
                <TouchableOpacity onPress={increaseFontSize} style={{ paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 20, color: '#9ca3af' }}>+</Text>
                </TouchableOpacity>
              </View>
              {/* Line Spacing row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 48 }}>
                <Text style={{ flex: 1, fontSize: 16, color: '#222', fontWeight: '500' }}>Line Spacing</Text>
                <TouchableOpacity onPress={() => setLineSpacing(Math.max(1.0, parseFloat((lineSpacing - 0.1).toFixed(1))))} style={{ paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 20, color: '#9ca3af' }}>-</Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 16, color: '#222', marginHorizontal: 4 }}>{lineSpacing.toFixed(1)}</Text>
                <TouchableOpacity onPress={() => setLineSpacing(Math.min(3.0, parseFloat((lineSpacing + 0.1).toFixed(1))))} style={{ paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 20, color: '#9ca3af' }}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 16 }}>
              {FONT_OPTIONS.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setFontFamily(opt.value)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: 12,
                    paddingHorizontal: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: '#e5e7eb',
                    backgroundColor: fontFamily === opt.value ? '#f3f4f6' : 'transparent',
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ flex: 1, fontSize: 16, color: '#222', fontFamily: opt.value === 'System' ? undefined : opt.value }}>{opt.label}</Text>
                  {fontFamily === opt.value && (
                    <Check size={20} color="#4f46e5" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  // Enhanced translation toggle with smoother animation
  const toggleTranslationWithAnimation = () => {
    // Configure layout animation for smooth content changes
    LayoutAnimation.configureNext({
      duration: 400,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      update: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });

    const newShowTranslation = !showTranslation;
    
    if (newShowTranslation) {
      // Show translation with smooth fade in and scale
      toggleTranslation();
      translationOpacity.setValue(0);
      translationScale.setValue(0.95);
      
      Animated.parallel([
        Animated.timing(translationOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(translationScale, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      // Hide translation with smooth fade out and scale
      Animated.parallel([
        Animated.timing(translationOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translationScale, {
          toValue: 0.95,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start(() => {
        toggleTranslation();
      });
    }
  };

  if (loading || !story) {
    return <StoryLoadingSkeleton />;
  }
  if (error) {
    return <View style={styles.loadingContainer}><Text style={styles.errorText}>{error}</Text></View>;
  }

  return (
    <SafeAreaView style={styles.storyModalContainer}>
      {/* Header */}
      <View style={styles.storyModalHeader}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            backgroundColor: '#fff',
            borderRadius: 999,
            padding: 8,
            borderWidth: 1,
            borderColor: '#e5e7eb',
            shadowColor: '#000',
            shadowOpacity: 0.06,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
            marginRight: 16,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft size={22} color="#111827" strokeWidth={2} />
        </TouchableOpacity>
        
        <View style={styles.storyProgress}>
          <View style={styles.storyProgressBar}>
            <View 
              style={[
                styles.storyProgressFill,
                {
                  width: `${currentProgress}%`,
                }
              ]}
            />
          </View>
        </View>
      </View>

      {/* Story Header Info */}
      <View style={styles.storyInfo}>
        {imageUrl ? (
          <Image 
            source={{ 
              uri: imageUrl,
              cache: Platform.OS === 'android' ? 'force-cache' : 'default'
            }} 
            style={styles.storyInfoImage} 
            resizeMode="cover"
            defaultSource={Platform.OS === 'android' ? require('@/assets/images/creative-writing.png') : undefined}
            fadeDuration={Platform.OS === 'android' ? 300 : 0}
            onError={(error) => {
              console.log('Story image loading error:', error.nativeEvent.error);
              // Set imageUrl to null on error to show fallback
              setImageUrl(null);
            }}
            onLoadStart={() => {
              if (Platform.OS === 'android') {
                // Optional: Add loading state handling for Android
              }
            }}
          />
        ) : (
          <Image 
            source={require('@/assets/images/creative-writing.png')} 
            style={styles.storyInfoImage} 
            resizeMode="cover"
          />
        )}
        <View style={styles.storyInfoContent}>
          <View style={styles.storyInfoHeader}>
            <View className="bg-indigo-600 rounded-md px-2 py-0.5 mr-2">
              <Text className="text-white font-bold text-base">{(LEVELS[Number(story.level)] || 'A1').slice(0, 2)}</Text>
            </View>
            <Animated.Text 
              className={`font-bold text-gray-800 ${getStoryFontSizes(showTranslation ? current_instruct : (story.language || current_instruct)).nameClass}`}
              style={{ 
                opacity: showTranslation ? translationOpacity : 1,
                transform: [{ scale: showTranslation ? translationScale : 1 }]
              }}
            >
              {removeTrailingPunctuation(showTranslation && translatedName ? translatedName : (story.name || 'Untitled'))}
            </Animated.Text>
          </View>
          <Animated.Text 
            className={`text-gray-500 ${getStoryFontSizes(showTranslation ? current_instruct : (story.language || current_instruct)).descriptionClass}`}
            style={{ 
              opacity: showTranslation ? translationOpacity : 1,
              transform: [{ scale: showTranslation ? translationScale : 1 }]
            }}
          >
            {showTranslation && translatedDescription ? translatedDescription : story.description}
          </Animated.Text>
        </View>
      </View>

      {/* Translation Toggle */}
      <View className="flex-row items-center justify-between px-5 py-3 border-b border-gray-100">
        <View className="flex-row items-center gap-3">
          <Text className="text-sm text-gray-900 font-medium">Translation</Text>
          <TouchableOpacity
            onPress={toggleTranslationWithAnimation}
            style={{
              width: 44,
              height: 24,
              backgroundColor: showTranslation ? '#4f46e5' : '#e5e7eb',
              borderRadius: 12,
              padding: 2,
              justifyContent: 'center',
            }}
            activeOpacity={0.7}
          >
            <View
              style={{
                width: 20,
                height: 20,
                backgroundColor: 'white',
                borderRadius: 10,
                transform: showTranslation ? [{ translateX: 20 }] : [],
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.2,
                shadowRadius: 2,
                elevation: 2,
              }}
            />
          </TouchableOpacity>
        </View>
        <View className="flex-row items-center gap-2">
          {/* Only show audio button if audioID is available (not "unavailable" or missing) */}
          {story?.audioID && story.audioID !== "unavailable" && (
            <TouchableOpacity 
              style={[
                { padding: 8, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#111', alignItems: 'center', justifyContent: 'center' },
                (showAudioPlayer || storyAudioStatus?.playing) && { backgroundColor: '#ede9fe', borderColor: '#4f46e5' },
              ]}
              onPress={async () => {
                if (!story?.audioID || story.audioID === "unavailable") {
                  setStoryAudioError('No audio available for this story');
                  return;
                }

                // If audio player is not shown, show it and load/play audio
                if (!showAudioPlayer) {
                  setShowAudioPlayer(true);
                  Animated.timing(audioPlayerAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: false,
                  }).start();

                  // If we don't have audio URI yet, load it
                  if (!storyAudioUri) {
                    await handleStoryAudioPlay();
                  } else {
                    // If we have audio URI, just play it
                    await storyPlayer.play();
                  }
                } else {
                  // If audio player is shown, toggle play/pause
                  if (storyAudioStatus?.playing) {
                    await storyPlayer.pause();
                  } else {
                    if (storyAudioUri) {
                      await storyPlayer.play();
                    } else {
                      await handleStoryAudioPlay();
                    }
                  }
                }
              }}
              disabled={storyAudioLoading}
            >
            {storyAudioLoading ? (
              <ActivityIndicator size={16} color="#4f46e5" />
            ) : (
              <Image
                source={require('@/assets/icons/audio.png')}
                style={{ 
                  width: 16, 
                  height: 16, 
                  tintColor: (showAudioPlayer || storyAudioStatus?.playing) ? '#4f46e5' : '#111' 
                }}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              { padding: 8, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#111', alignItems: 'center', justifyContent: 'center' },
              settingsActive && { backgroundColor: '#ede9fe', borderColor: '#4f46e5' },
            ]}
            onPress={() => { setShowSettingsModal(true); setSettingsActive(true); }}
            onPressOut={() => setSettingsActive(false)}
          >
            <Image
              source={require('@/assets/icons/settings.png')}
              style={{ width: 16, height: 16, tintColor: settingsActive ? '#4f46e5' : '#111' }}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Story Content */}
      <ScrollView 
        style={[
          styles.storyContentContainer,
          showAudioPlayer && styles.storyContentWithAudio
        ]} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.storyTextContainer}>
          <View style={styles.tokensContainer}>
            {pageTokens.map((item, idx) => {
              if (item.type === 'linebreak') {
                return <View key={item.key} style={{ height: fontSize * lineSpacing * 0.7 }} />;
              }
              
              // Check if this is the last token of a sentence for translation display
              const isLastTokenOfSentence = () => {
                if (item.type !== 'sentence') return false;
                
                // Look ahead to see if next token is from different sentence or end of tokens
                const nextIdx = idx + 1;
                if (nextIdx >= pageTokens.length) return true;
                
                const nextToken = pageTokens[nextIdx];
                return nextToken.type === 'linebreak' || 
                       (nextToken.type === 'sentence' && nextToken.sentenceIdx !== item.sentenceIdx);
              };
              
              const renderTranslation = () => {
                if (!showTranslation || !isLastTokenOfSentence()) return null;
                
                const originalSentence = sentences[item.sentenceIdx];
                if (!originalSentence?.translations) return null;
                
                // Get current_instruct language from course data
                const translation = originalSentence.translations[current_instruct];
                
                if (!translation) return null;
                
                return (
                  <Animated.View 
                    key={`translation-${item.sentenceIdx}`} 
                    style={{ 
                      width: '100%', 
                      marginTop: 4, 
                      marginBottom: fontSize * 0.5,
                      opacity: translationOpacity,
                      transform: [{ scale: translationScale }]
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontFamily: 'System',
                        lineHeight: 18,
                        color: '#6b7280',
                        fontStyle: 'italic',
                        paddingLeft: 8,
                      }}
                    >
                      {translation}
                    </Text>
                  </Animated.View>
                );
              };

              if (PUNCTUATION_SET.has(item.token)) {
                return (
                  <React.Fragment key={`fragment-${item.key}`}>
                    <SmartToken
                      token={item.token}
                      userId={userId}
                      languageCode={current_learn}
                      onTokenClick={handleTokenClickCallback}
                      fontSize={fontSize}
                      fontFamily={fontFamily}
                      textStyle={{ lineHeight: fontSize * lineSpacing }}
                      index={idx}
                      tokens={pageTokens.map(t => t.token)}
                      preventOrphanPunctuation={true}
                    />
                    {renderTranslation()}
                  </React.Fragment>
                );
              }

              // Replace SmartDictionary with SmartToken
              return (
                <React.Fragment key={`fragment-${item.key}`}>
                  <SmartToken
                    token={item.token}
                    userId={userId}
                    languageCode={current_learn}
                    onTokenClick={handleTokenClickCallback}
                    fontSize={fontSize}
                    fontFamily={fontFamily}
                    textStyle={{ lineHeight: fontSize * lineSpacing }}
                    index={idx}
                    tokens={pageTokens.map(t => t.token)}
                    preventOrphanPunctuation={true}
                  />
                  {renderTranslation()}
                </React.Fragment>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Navigation */}
      <View className={`flex-row items-center justify-center mb-2 mt-1`} 
            style={{ paddingBottom: Platform.OS === 'android' ? 24 : 0 }}>
        <TouchableOpacity
          className={`p-2 bg-gray-100 rounded-lg mr-6 ${page === 0 ? 'opacity-50' : ''}`}
          disabled={page === 0}
          onPress={() => setPage(p => Math.max(0, p - 1))}
        >
          <Ionicons name="chevron-back" size={20} color={page === 0 ? "#9ca3af" : "#4f46e5"} />
        </TouchableOpacity>
        <Text className="text-base text-gray-700 font-medium mx-2">
          Page {page + 1} of {totalPages}
        </Text>
        <TouchableOpacity
          className={`p-2 bg-gray-100 rounded-lg ml-6 ${page === totalPages - 1 ? 'opacity-50' : ''}`}
          disabled={page === totalPages - 1}
          onPress={() => {
            if (page === totalPages - 1) {
              // On last page, navigate back or show completion
              router.back();
            } else {
              setPage(p => Math.min(totalPages - 1, p + 1));
            }
          }}
        >
          <Ionicons name="chevron-forward" size={20} color={page === totalPages - 1 ? "#9ca3af" : "#4f46e5"} />
        </TouchableOpacity>
      </View>

      {/* Audio Player - Only shows when audio button is pressed */}
      <Animated.View
        style={[
          styles.audioPlayer,
          {
            opacity: audioPlayerAnim,
            transform: [{
              translateY: audioPlayerAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [200, 0],
              })
            }]
          }
        ]}
        pointerEvents={showAudioPlayer ? 'auto' : 'none'}
      >
        <View style={styles.audioHeader}>
          <Text style={styles.audioTitle}>{story.name || 'Audio'}</Text>
          <TouchableOpacity onPress={handleCloseAudioPlayer}>
            <X size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        <View style={styles.audioProgress}>
          <TouchableOpacity 
            style={styles.audioProgressBar} 
            onPress={handleProgressBarPress}
            activeOpacity={1}
          >
            <View style={[styles.audioProgressFill, { width: storyAudioStatus?.duration ? `${((storyAudioStatus.currentTime ?? 0) / (storyAudioStatus.duration || 1)) * 100}%` : '0%' }]} />
            <View style={[
              styles.audioProgressThumb, 
              { 
                left: storyAudioStatus?.duration ? `${((storyAudioStatus.currentTime ?? 0) / (storyAudioStatus.duration || 1)) * 100}%` : '0%',
                marginLeft: -6 // Half of thumb width to center it
              }
            ]} />
          </TouchableOpacity>
        </View>

        <View style={styles.audioTimeContainer}>
          <Text style={styles.audioTime}>
            {storyAudioStatus?.currentTime !== undefined ? Math.floor(storyAudioStatus.currentTime / 60).toString().padStart(2, '0') + ':' + Math.floor(storyAudioStatus.currentTime % 60).toString().padStart(2, '0') : '00:00'}
          </Text>
          <Text style={styles.audioTime}>
            {storyAudioStatus?.duration !== undefined ? Math.floor(storyAudioStatus.duration / 60).toString().padStart(2, '0') + ':' + Math.floor(storyAudioStatus.duration % 60).toString().padStart(2, '0') : '00:00'}
          </Text>
        </View>

        <View style={styles.audioControls}>
          <TouchableOpacity style={styles.audioControlButton} onPress={handleSkipBack}>
            <SkipBack size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.playPauseButton} 
            onPress={async () => {
              if (storyAudioStatus?.playing) {
                await storyPlayer.pause();
              } else {
                await storyPlayer.play();
              }
            }}
            disabled={!storyAudioUri}
          >
            {storyAudioStatus?.playing ? (
              <Pause size={24} color="white" strokeWidth={2} fill="white" />
            ) : (
              <Play size={24} color="white" strokeWidth={2} fill="white" />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.audioControlButton} onPress={handleSkipForward}>
            <SkipForward size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Settings Modal */}
      {renderSettingsModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white'
  },
  errorText: {
    color: '#ef4444'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6366f1',
    fontFamily: 'Inter-Medium',
  },
  storyModalContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  storyModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  storyProgress: {
    flex: 1,
  },
  storyProgressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  storyProgressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 2,
  },
  storyInfo: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  storyInfoImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  storyInfoContent: {
    flex: 1,
  },
  storyInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  storyLevelBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  storyLevelText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  storyInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  storyInfoDescription: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 16,
  },
  storyContentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  storyContentWithAudio: {
    marginBottom: 160,
  },
  storyTextContainer: {
    paddingVertical: 20,
  },
  tokensContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  tokenWrapper: {
    marginRight: 4,
    marginBottom: 4,
  },
  punctuationToken: {
    marginRight: 0,
  },
  audioPlayer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'android' ? 48 : 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 12,
  },
  audioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  audioTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  audioProgress: {
    marginBottom: 8,
  },
  audioProgressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    position: 'relative',
  },
  audioProgressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 2,
  },
  audioProgressThumb: {
    position: 'absolute',
    top: -6,
    left: '50%',
    width: 16,
    height: 16,
    backgroundColor: '#4f46e5',
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  audioTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  audioTime: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  audioControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  audioControlButton: {
    padding: 8,
  },
  playPauseButton: {
    width: 48,
    height: 48,
    backgroundColor: '#4f46e5',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  settingsModal: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.8,
    paddingBottom: 20,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  settingsContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  settingSection: {
    marginVertical: 16,
  },
  settingSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 12,
  },
  settingLabel: {
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  colorPicker: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedColor: {
    borderColor: '#111827',
  },
  colorButton: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  toggleSetting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  
  // 🎨 SKELETON STYLES
  skeletonBase: {
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
  },
  skeletonParagraph: {
    marginBottom: 16,
  },
  skeletonLine: {
    height: 18,
    width: '100%',
    marginBottom: 8,
  },
  skeletonLineShort: {
    width: '75%',
  },
});

// 🎨 BEAUTIFUL SKELETON LOADING COMPONENTS
const StoryLoadingSkeleton = () => (
  <SafeAreaView style={styles.storyModalContainer}>
    {/* Header Skeleton */}
    <View style={styles.storyModalHeader}>
      <View style={[styles.skeletonBase, { width: 40, height: 40, borderRadius: 20 }]} />
      <View style={[styles.skeletonBase, { flex: 1, height: 4, marginLeft: 16, borderRadius: 2 }]} />
    </View>

    {/* Story Info Skeleton */}
    <View style={styles.storyInfo}>
      {/* Image Skeleton */}
      <View style={[styles.skeletonBase, styles.storyInfoImage]} />
      
      {/* Content Skeleton */}
      <View style={styles.storyInfoContent}>
        <View style={styles.storyInfoHeader}>
          <View style={[styles.skeletonBase, { width: 40, height: 28, borderRadius: 4 }]} />
          <View style={[styles.skeletonBase, { width: 120, height: 20, borderRadius: 4, marginLeft: 8 }]} />
        </View>
        <View style={[styles.skeletonBase, { width: '80%', height: 16, borderRadius: 4, marginTop: 8 }]} />
        <View style={[styles.skeletonBase, { width: '60%', height: 16, borderRadius: 4, marginTop: 4 }]} />
      </View>
    </View>

    {/* Translation Toggle Skeleton */}
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={[styles.skeletonBase, { width: 80, height: 16, borderRadius: 4 }]} />
        <View style={[styles.skeletonBase, { width: 44, height: 24, borderRadius: 12, marginLeft: 12 }]} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={[styles.skeletonBase, { width: 32, height: 32, borderRadius: 8 }]} />
        <View style={[styles.skeletonBase, { width: 32, height: 32, borderRadius: 8 }]} />
      </View>
    </View>

    {/* Story Content Skeleton */}
    <View style={styles.storyContentContainer}>
      <View style={styles.storyTextContainer}>
        <View style={styles.skeletonParagraph}>
          <View style={[styles.skeletonBase, styles.skeletonLine]} />
          <View style={[styles.skeletonBase, styles.skeletonLine]} />
          <View style={[styles.skeletonBase, styles.skeletonLine, styles.skeletonLineShort]} />
        </View>
        <View style={styles.skeletonParagraph}>
          <View style={[styles.skeletonBase, styles.skeletonLine]} />
          <View style={[styles.skeletonBase, styles.skeletonLine]} />
          <View style={[styles.skeletonBase, styles.skeletonLine, styles.skeletonLineShort]} />
        </View>
        <View style={styles.skeletonParagraph}>
          <View style={[styles.skeletonBase, styles.skeletonLine]} />
          <View style={[styles.skeletonBase, styles.skeletonLine, styles.skeletonLineShort]} />
        </View>
      </View>
    </View>

    {/* Navigation Skeleton */}
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16, marginTop: 4, paddingBottom: Platform.OS === 'android' ? 24 : 0 }}>
      <View style={[styles.skeletonBase, { width: 40, height: 40, borderRadius: 8, marginRight: 24 }]} />
      <View style={[styles.skeletonBase, { width: 80, height: 20, borderRadius: 4 }]} />
      <View style={[styles.skeletonBase, { width: 40, height: 40, borderRadius: 8, marginLeft: 24 }]} />
    </View>
  </SafeAreaView>
);

export default ReadStory; 