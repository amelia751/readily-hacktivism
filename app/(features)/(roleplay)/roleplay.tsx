import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, APPWRITE_RESOURCE_DATABASE_ID, databases, fetchWithJwt, storage } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { retryConfig, withRetry } from '@/utils/retryUtils';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import { Bot, MessageCircle, Trash2, Volume2 } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, FlatList, Image, LayoutChangeEvent, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Query } from 'react-native-appwrite';
import { GestureHandlerRootView, PanGestureHandler, State } from 'react-native-gesture-handler';

const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_SCENARIO_IMAGE_BUCKET_ID = '685c72430037f398c21c';
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;
const APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID;
const APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID;
const APPWRITE_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MESSAGE_COLLECTION_ID;
const APPWRITE_CHAT_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_CHAT_DATABASE_ID;

interface SavedPhrase {
  id: string;
  text: string;
  translation: string;
  timestamp: string;
  source: 'roleplay' | 'chat';
  scenario_name?: string;
  friend_name?: string;
  audioID?: string[];
}

// Function to get authenticated image URL for scenario images
const getAuthenticatedScenarioImageUrl = (imageID: string) => {
  if (!APPWRITE_SCENARIO_IMAGE_BUCKET_ID || !imageID) {
    return null;
  }
  
  return storage.getFileView(APPWRITE_SCENARIO_IMAGE_BUCKET_ID, imageID).toString();
};

// Separate component for saved phrase items to handle state properly
const SavedPhraseItem = ({ item, onDelete, onAudioPress, audioStatus, audioLoading }: { 
  item: SavedPhrase; 
  onDelete: (phrase: SavedPhrase) => void; 
  onAudioPress: (phraseId: string, audioIds: string[]) => void; 
  audioStatus: any;
  audioLoading: boolean;
}) => {
  const translateX = useRef(new Animated.Value(0)).current;
  const [isRevealed, setIsRevealed] = useState(false);

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX } = event.nativeEvent;
      
      if (translationX < -80) {
        // Swipe left to reveal delete button
        setIsRevealed(true);
        Animated.spring(translateX, {
          toValue: -80,
          useNativeDriver: true,
        }).start();
      } else if (translationX > 20 && isRevealed) {
        // Swipe right to hide delete button
        setIsRevealed(false);
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      } else {
        // Snap back to current state
        Animated.spring(translateX, {
          toValue: isRevealed ? -80 : 0,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  return (
    <View style={{ position: 'relative', marginHorizontal: 16, marginVertical: 4 }}>
      {/* Delete button background */}
      {isRevealed && (
        <View className="absolute right-1 top-0 bottom-0 w-20 bg-red-500 rounded-xl justify-center items-center z-10 ml-0.5">
          <TouchableOpacity
            onPress={() => onDelete(item)}
            className="w-full h-full justify-center items-center"
            style={{ height: '100%' }}
          >
            <Trash2 size={24} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}

      {/* Main content */}
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        <Animated.View 
          style={{ 
            transform: [{ translateX }], 
            backgroundColor: 'white',
            borderRadius: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
            elevation: 2,
            zIndex: 2,
            minHeight: 80 // Add minimum height to ensure consistent appearance
          }}
        >
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <View style={{ flex: 1 }}>
                {/* Main text should be the Chinese/learning language */}
                <Text style={{ fontSize: 16, fontFamily: 'Inter-Regular', color: '#111827', marginBottom: 4 }}>
                  {item.text}
                </Text>
                {/* Translation should be the English/instruction language */}
                <Text style={{ fontSize: 14, fontFamily: 'Inter-Regular', color: '#6b7280', fontStyle: 'italic' }}>
                  {item.translation}
                </Text>
              </View>
              {/* Voice button */}
              <TouchableOpacity
                onPress={() => onAudioPress(item.id, item.audioID || [])}
                style={{
                  padding: 8,
                  backgroundColor: '#f9fafb',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: '#e5e7eb',
                  ...(audioStatus?.playing && {
                    backgroundColor: '#ede9fe',
                    borderColor: '#6366f1',
                  })
                }}
                disabled={audioLoading}
                accessible={true}
                accessibilityLabel="Play pronunciation"
              >
                {audioLoading ? (
                  <ActivityIndicator size="small" color="#6b7280" />
                ) : (
                  <Volume2 
                    size={20} 
                    color={audioStatus?.playing ? "#4f46e5" : "#6b7280"} 
                    strokeWidth={2} 
                  />
                )}
              </TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {item.source === 'roleplay' ? (
                  <Bot size={14} color="#6b7280" strokeWidth={2} style={{ marginRight: 6 }} />
                ) : (
                  <MessageCircle size={14} color="#6b7280" strokeWidth={2} style={{ marginRight: 6 }} />
                )}
                <Text style={{ fontSize: 12, fontFamily: 'Inter-Regular', color: '#9ca3af' }}>
                  {item.source === 'roleplay' ? (item.scenario_name || 'Roleplay') : (item.friend_name || 'Chat')}
                </Text>
              </View>
              <Text style={{ fontSize: 12, fontFamily: 'Inter-Regular', color: '#9ca3af' }}>
                {item.timestamp}
              </Text>
            </View>
          </View>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

const Roleplay = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'explore' | 'your' | 'saved'>('explore');
  const [search, setSearch] = useState('');
  const [yourScenarios, setYourScenarios] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [exploreScenarios, setExploreScenarios] = useState<any[]>([]);
  const [explorePage, setExplorePage] = useState(0);
  const [exploreTotal, setExploreTotal] = useState(0);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [yourPage, setYourPage] = useState(0);
  const [yourTotal, setYourTotal] = useState(0);
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>([]);
  const [savedPhrasesLoading, setSavedPhrasesLoading] = useState(false);
  // Audio playback state
  const [audioUris, setAudioUris] = useState<{ [key: string]: string }>({});
  const [audioLoading, setAudioLoading] = useState(false);
  const player = useAudioPlayer();
  const status = useAudioPlayerStatus(player);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;
  const [tabWidths, setTabWidths] = useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = useState<{ [key: string]: number }>({});
  
  // Monitor audio status to reset playing state when audio finishes
  useEffect(() => {
    if (status && status.isLoaded && !status.playing) {
      // Audio has finished playing - reset loading state
      const timer = setTimeout(() => {
        setAudioLoading(false);
      }, 100); // Small delay to ensure status is stable
      
      return () => clearTimeout(timer);
    }
  }, [status?.playing, status?.isLoaded]);
  
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    type: 'info' | 'success' | 'warning' | 'error';
    title: string;
    text: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    type: 'info',
    title: '',
    text: '',
  });
  const router = useRouter();

  // Language toggle state
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course = courseRaw || {};
  const current_instruct = course.current_instruct || '';
  const current_learn = course.current_learn || '';
  const instructLang = NATIVE_LANGUAGES.find(l => l.code === current_instruct);
  const learnLang = LEARN_LANGUAGES.find(l => l.code === current_learn);
  const [showLearn, setShowLearn] = useState(true);

  // Helper function to determine font size based on language
  const getScenarioFontSizes = (language: string) => {
    // Languages with shorter tokens (keep current size)
    const shortTokenLanguages = ['zh-CN', 'ja', 'ko', 'th', 'zh', 'zh-TW'];
    const isShortToken = shortTokenLanguages.includes(language);
    
    return {
      nameClass: isShortToken ? 'text-lg' : 'text-base', // lg for short token, base for others
      descriptionClass: isShortToken ? 'text-sm' : 'text-xs' // sm for short token, xs for others
    };
  };

  const removeTrailingPunctuation = (text: string) => {
    return text.replace(/[.!?。！？]*$/, '');
  };

  // Helper function to extract translation for specific language from array
  const getTranslation = (translateArray: string[], languageCode: string): string => {
    if (!translateArray || !Array.isArray(translateArray)) return '';
    const translation = translateArray.find(t => t.startsWith(`${languageCode}:`));
    return translation ? translation.substring(languageCode.length + 1) : '';
  };

  // Helper function to get all unique tags from scenarios
  const getAllTags = (scenarios: any[]): string[] => {
    const allTags = new Set<string>();
    scenarios.forEach(scenario => {
      if (scenario.tags && Array.isArray(scenario.tags)) {
        scenario.tags.forEach((tag: string) => allTags.add(tag));
      }
    });
    return Array.from(allTags).sort();
  };

  // Get current user info on mount
  useEffect(() => {
    (async () => {
      try {
        const currentUser = await account.get();
        setUserId(currentUser.$id);
      } catch (err) {
        console.error('Failed to get current user:', err);
      }
    })();
  }, []);

  // Fetch explore scenarios when tab is 'explore'
  useEffect(() => {
    if (activeTab === 'explore' && APPWRITE_ROLEPLAY_COLLECTION_ID && !exploreLoading) {
      setExploreLoading(true);
      (async () => {
        try {
          const queries = [
            Query.equal('private', false), // Only public scenarios
            Query.orderDesc('$createdAt'),
            Query.offset(explorePage * 10),
            Query.limit(10),
          ];
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_ROLEPLAY_COLLECTION_ID,
            queries
          );
          setExploreScenarios(res.documents);
          setExploreTotal(res.total);
        } catch (err) {
          console.error('Failed to fetch explore scenarios:', err);
          setExploreScenarios([]);
          setExploreTotal(0);
        } finally {
          setExploreLoading(false);
        }
      })();
    }
  }, [activeTab, explorePage]);

  // Fetch user's scenarios when tab is 'your' and userId is available
  useEffect(() => {
    if (activeTab === 'your' && userId && APPWRITE_ROLEPLAY_COLLECTION_ID) {
      (async () => {
        try {
          const queries = [
            Query.equal('creator', userId),
            Query.orderDesc('$createdAt'),
          ];
          
          const res = await databases.listDocuments(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_ROLEPLAY_COLLECTION_ID,
            queries
          );
          setYourScenarios(res.documents);
          setYourTotal(res.total);
        } catch (err) {
          console.error('Failed to fetch user scenarios:', err);
          setYourScenarios([]);
          setYourTotal(0);
        }
      })();
    }
  }, [activeTab, userId]);

  // Fetch saved phrases when tab is 'saved' or when languages change
  useEffect(() => {
    if (activeTab === 'saved' && userId && !savedPhrasesLoading && current_instruct && current_learn) {
      loadSavedPhrases();
    }
  }, [activeTab, userId, current_instruct, current_learn]);

  const loadSavedPhrases = async () => {
    if (!userId) return;
    
    setSavedPhrasesLoading(true);
    try {
      const phrases: SavedPhrase[] = [];
      const phrasesToTranslate: any[] = []; // For background translation
      
      // Fetch saved roleplay messages
      if (APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) {
        const roleplayResponse = await databases.listDocuments(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
          [
            Query.equal('saved', true),
            Query.orderDesc('$createdAt'),
            Query.limit(100)
          ]
        );

        for (const doc of roleplayResponse.documents) {
          // Get scenario name for context
          let scenarioName = 'Roleplay';
          try {
            if (doc.scenarioID) {
              const scenarioResponse = await databases.getDocument(
                APPWRITE_RESOURCE_DATABASE_ID!,
                APPWRITE_ROLEPLAY_COLLECTION_ID!,
                doc.scenarioID
              );
              
              // Use the current instruction language for scenario name display
              scenarioName = getTranslation(scenarioResponse.scenario_translate, current_instruct) || 
                            scenarioResponse.scenario || 
                            'Roleplay';
            }
          } catch (error) {
            console.error('Failed to fetch scenario name:', error);
            scenarioName = 'Roleplay';
          }

          // Get translation for current language
          const findByLanguage = (array: string[], language: string) => {
            if (!Array.isArray(array)) return null;
            const item = array.find(item => item.startsWith(`${language}:`));
            return item ? item.split(':').slice(1).join(':') : null;
          };

          const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
          const existingAudioIDs = Array.isArray(doc.audioID) ? doc.audioID : [];
          
          // Get both language versions
          const instructTranslation = findByLanguage(existingTranslations, current_instruct);
          const learnTranslation = findByLanguage(existingTranslations, current_learn);
          
          // Check if we have the required translations
          const hasInstructTranslation = !!instructTranslation;
          const hasLearnTranslation = !!learnTranslation;
          
          // Determine which is the original and which is the translation
          let originalText = doc.message;
          let translatedText = instructTranslation || 'Translating...';
          
          // If we have both translations, determine the correct assignment
          if (instructTranslation && learnTranslation) {
            // If doc.message matches the instruction language translation, 
            // then the original was in learning language
            if (doc.message === instructTranslation) {
              originalText = learnTranslation;
              translatedText = instructTranslation;
          } else {
              // Otherwise, assume doc.message is in learning language
              originalText = doc.message;
              translatedText = instructTranslation;
            }
          } else if (learnTranslation) {
            // If we only have learn translation, use it as original
            originalText = learnTranslation;
            translatedText = doc.message;
          } else if (!hasInstructTranslation) {
            // If no instruction translation exists, queue for background translation
            phrasesToTranslate.push({
              doc,
              source: 'roleplay',
              scenarioName,
              missingLanguage: current_instruct
            });
          }

          phrases.push({
            id: doc.$id,
            text: originalText, // This should be the Chinese/learning language text
            translation: translatedText, // This should be the English/instruction language text
            timestamp: new Date(doc.$createdAt).toLocaleDateString(),
            source: 'roleplay',
            scenario_name: scenarioName,
            audioID: existingAudioIDs
          });
        }
      }

      // Fetch saved chat messages
      if (APPWRITE_MESSAGE_COLLECTION_ID && APPWRITE_CHAT_DATABASE_ID) {
        const chatResponse = await databases.listDocuments(
          APPWRITE_CHAT_DATABASE_ID,
          APPWRITE_MESSAGE_COLLECTION_ID,
          [
            Query.equal('saved', true),
            Query.orderDesc('$createdAt'),
            Query.limit(100)
          ]
        );

        for (const doc of chatResponse.documents) {
          // Get friend name for context
          let friendName = 'Chat';
          try {
            // This would need to be implemented based on your friend/room structure
            friendName = 'Chat'; // Placeholder for now
          } catch (error) {
            console.error('Failed to fetch friend name:', error);
          }

          // Get translation for current language
          const findByLanguage = (array: string[], language: string) => {
            if (!Array.isArray(array)) return null;
            const item = array.find(item => item.startsWith(`${language}:`));
            return item ? item.split(':').slice(1).join(':') : null;
          };

          const existingTranslations = Array.isArray(doc.translations) ? doc.translations : [];
          
          // Get both language versions
          const instructTranslation = findByLanguage(existingTranslations, current_instruct);
          const learnTranslation = findByLanguage(existingTranslations, current_learn);
          
          // Check if we have the required translations
          const hasInstructTranslation = !!instructTranslation;
          
          // Determine which is the original and which is the translation
          let originalText = doc.message;
          let translatedText = instructTranslation || 'Translating...';
          
          // If we have both translations, determine the correct assignment
          if (instructTranslation && learnTranslation) {
            // If doc.message matches the instruction language translation, 
            // then the original was in learning language
            if (doc.message === instructTranslation) {
              originalText = learnTranslation;
              translatedText = instructTranslation;
          } else {
              // Otherwise, assume doc.message is in learning language
              originalText = doc.message;
              translatedText = instructTranslation;
            }
          } else if (learnTranslation) {
            // If we only have learn translation, use it as original
            originalText = learnTranslation;
            translatedText = doc.message;
          } else if (!hasInstructTranslation) {
            // If no instruction translation exists, queue for background translation
            phrasesToTranslate.push({
              doc,
              source: 'chat',
              friendName,
              missingLanguage: current_instruct
            });
          }

          phrases.push({
            id: doc.$id,
            text: originalText, // This should be the Chinese/learning language text
            translation: translatedText, // This should be the English/instruction language text
            timestamp: new Date(doc.$createdAt).toLocaleDateString(),
            source: 'chat',
            friend_name: friendName,
            audioID: Array.isArray(doc.audioID) ? doc.audioID : []
          });
        }
      }
      
      // Sort by timestamp (most recent first)
      phrases.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setSavedPhrases(phrases);

      // Process missing translations in background
      if (phrasesToTranslate.length > 0) {
        console.log(`Found ${phrasesToTranslate.length} saved phrases to translate for ${current_instruct}`);
        translateSavedPhrasesInBackground(phrasesToTranslate);
      }
    } catch (error) {
      console.error('Failed to load saved phrases:', error);
      setSavedPhrases([]);
    } finally {
      setSavedPhrasesLoading(false);
    }
  };

  // Background translation function for saved phrases
  const translateSavedPhrasesInBackground = async (phrasesToTranslate: any[]) => {
    // Simple translation function
    const translateText = async (text: string, targetLanguage: string): Promise<string> => {
      return withRetry(async () => {
        const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
        const prompt = `CRITICAL INSTRUCTION: You MUST translate the text to EXACTLY ${targetLanguage} language. Do NOT translate to any other language, even if the text is short or unclear.

IMPORTANT: If ${targetLanguage} is "zh-CN" or contains "Chinese", translate ONLY to Chinese. If ${targetLanguage} is "en" or contains "English", translate ONLY to English. Never deviate from the specified target language.

Translate the following text to ${targetLanguage} language ONLY. Return only the translation, no explanations: "${text}"

Target language: ${targetLanguage}
REMINDER: Translate ONLY to ${targetLanguage}, no other language allowed.`;

        const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        });

        const data = await response.json();
        const output = data.reply || data.answer || data.choices?.[0]?.message?.content || '';
        return typeof output === 'string' ? output.trim() : 'Translation unavailable';
      }, retryConfig.translation).catch(() => 'Translation failed');
    };

    for (const { doc, source, missingLanguage } of phrasesToTranslate) {
      try {
        console.log(`Generating translation for ${missingLanguage} from saved phrase: ${doc.message}`);
        
        // Translate the original message to the missing language
        const translation = await translateText(doc.message, missingLanguage);
        
        // Update the database
        const databaseId = source === 'roleplay' ? APPWRITE_RESOURCE_DATABASE_ID! : APPWRITE_CHAT_DATABASE_ID!;
        const collectionId = source === 'roleplay' ? APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID! : APPWRITE_MESSAGE_COLLECTION_ID!;
        
        // Get the current document to append the new language translation
        const currentDoc = await databases.getDocument(databaseId, collectionId, doc.$id);
        
        // Update arrays with new language data
        const existingTranslations = currentDoc.translations || [];
        const updatedTranslations = [...existingTranslations, `${missingLanguage}:${translation}`];
        
        await databases.updateDocument(databaseId, collectionId, doc.$id, {
          translations: updatedTranslations
        });
        
        console.log(`Background translation completed for ${missingLanguage}:`, translation);
        
        // Update the UI by reloading saved phrases (avoid infinite loop)
        setTimeout(() => {
          if (activeTab === 'saved') {
            loadSavedPhrases();
          }
        }, 100);
      } catch (error) {
        console.error('Failed to translate saved phrase in background:', error);
      }
    }
  };

  const handleDeleteSavedPhrase = async (phrase: SavedPhrase) => {
    try {
      // Update database
      const databaseId = phrase.source === 'roleplay' ? APPWRITE_RESOURCE_DATABASE_ID! : APPWRITE_CHAT_DATABASE_ID!;
      const collectionId = phrase.source === 'roleplay' ? APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID! : APPWRITE_MESSAGE_COLLECTION_ID!;

      await withRetry(async () => {
        await databases.updateDocument(
          databaseId,
          collectionId,
          phrase.id,
          {
            saved: false
          }
        );
      }, retryConfig.database);

      // Update UI
      setSavedPhrases(prev => prev.filter(p => p.id !== phrase.id));
      console.log(`Removed saved phrase: ${phrase.id}`);
    } catch (error) {
      console.error('Failed to delete saved phrase:', error);
    }
  };

  const showDeleteConfirmation = (phrase: SavedPhrase) => {
    setAlertConfig({
      visible: true,
      type: 'warning',
      title: 'Delete Saved Phrase',
      text: 'Are you sure you want to delete this saved phrase? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      onConfirm: () => {
        handleDeleteSavedPhrase(phrase);
        setAlertConfig(prev => ({ ...prev, visible: false }));
      },
      onCancel: () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
      }
    });
  };

  const renderSavedPhrase = ({ item }: { item: SavedPhrase }) => {
    return <SavedPhraseItem item={item} onDelete={showDeleteConfirmation} onAudioPress={playAudio} audioStatus={status} audioLoading={audioLoading} />;
  };

  // Audio playback function
  const playAudio = async (phraseId: string, audioIds: string[]) => {
    try {
      if (audioLoading) return; // Prevent multiple simultaneous audio requests
      
      const audioId = audioIds.find(id => id.startsWith(`${current_learn}:`))?.substring(current_learn.length + 1);
      if (!audioId || !APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID) return;

      setAudioLoading(true);

      // Check if audio is already cached locally
      let localAudioFile = audioUris[audioId];
      
      if (!localAudioFile) {
        // Download audio from storage
        localAudioFile = (FileSystem.cacheDirectory || '') + `${audioId}.mp3`;
        
        try {
          await withRetry(async () => {
            const fileUrl = storage.getFileView(APPWRITE_ROLEPLAY_AUDIO_BUCKET_ID, audioId).toString();
            const downloadResult = await FileSystem.downloadAsync(fileUrl, localAudioFile);
            
            if (downloadResult.status !== 200) {
              throw new Error(`Download failed with status: ${downloadResult.status}`);
            }
            
            setAudioUris(prev => ({ ...prev, [audioId]: localAudioFile }));
          }, {
            maxAttempts: 3,
            delay: 1000,
            backoff: true,
            onRetry: (attempt: number, error: any) => {
              console.log(`🔄 [AUDIO RETRY] Download attempt ${attempt} failed:`, error);
            }
          });
        } catch (downloadError) {
          console.error('Failed to download audio after retries:', downloadError);
          setAudioLoading(false);
          return;
        }
      }

      // Play audio
      player.replace({ uri: localAudioFile });
      await player.play();

    } catch (error) {
      console.error('Failed to play audio:', error);
      setAudioLoading(false);
    } finally {
      setAudioLoading(false);
    }
  };

  // Current scenarios to display
  const scenarios = activeTab === 'explore' ? exploreScenarios : yourScenarios;

  // Filter scenarios based on search and selected tag
  const filteredScenarios = scenarios.filter(scenario => {
    // Search filter
    const searchTerm = search.toLowerCase();
    
    if (searchTerm) {
      // Get scenario name in both languages
      const scenarioNameEn = scenario.scenario || '';
      const scenarioNameLearn = getTranslation(scenario.scenario_translate, current_learn) || '';
      const scenarioNameInstruct = getTranslation(scenario.scenario_translate, current_instruct) || '';
      
      // Get roles in both languages
      const yourRoleEn = scenario.your_role || '';
      const yourRoleLearn = getTranslation(scenario.your_role_translate, current_learn) || '';
      const yourRoleInstruct = getTranslation(scenario.your_role_translate, current_instruct) || '';
      
      const botRoleEn = scenario.bot_role || '';
      const botRoleLearn = getTranslation(scenario.bot_role_translate, current_learn) || '';
      const botRoleInstruct = getTranslation(scenario.bot_role_translate, current_instruct) || '';

      // Search in all language variants
      const matchesSearch = 
        scenarioNameEn.toLowerCase().includes(searchTerm) ||
        scenarioNameLearn.toLowerCase().includes(searchTerm) ||
        scenarioNameInstruct.toLowerCase().includes(searchTerm) ||
        yourRoleEn.toLowerCase().includes(searchTerm) ||
        yourRoleLearn.toLowerCase().includes(searchTerm) ||
        yourRoleInstruct.toLowerCase().includes(searchTerm) ||
        botRoleEn.toLowerCase().includes(searchTerm) ||
        botRoleLearn.toLowerCase().includes(searchTerm) ||
        botRoleInstruct.toLowerCase().includes(searchTerm);

      if (!matchesSearch) return false;
    }

    // Tag filter
    const matchesTag = !selectedTag || (scenario.tags && scenario.tags.includes(selectedTag));

    return matchesTag;
  });

  // Get all available tags for the filter
  const availableTags = getAllTags(scenarios);

  // Monitor audio status to reset playing state when audio finishes
  useEffect(() => {
    if (status && status.isLoaded && !status.playing) {
      // Audio has finished playing - reset loading state
      const timer = setTimeout(() => {
        setAudioLoading(false);
      }, 100); // Small delay to ensure status is stable
      
      return () => clearTimeout(timer);
    }
  }, [status?.playing, status?.isLoaded]);

  // Measure tab layout
  const onTabLayout = (event: LayoutChangeEvent, tab: 'explore' | 'your' | 'saved') => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [tab]: width }));
    setTabPositions(prev => ({ ...prev, [tab]: x }));
  };

  // Handle tab change with animation
  const handleTabChange = (newTab: 'explore' | 'your' | 'saved') => {
    // Animate the tab indicator
    Animated.spring(tabIndicatorAnim, {
      toValue: tabPositions[newTab] || 0,
      tension: 50,
      friction: 8,
      useNativeDriver: true,
    }).start();

    // Start fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: newTab === 'explore' ? -20 : newTab === 'your' ? 0 : 20,
        duration: 150,
        useNativeDriver: true,
      })
    ]).start(() => {
      setActiveTab(newTab);
      // Reset slide position for entrance animation
      slideAnim.setValue(newTab === 'explore' ? 20 : newTab === 'your' ? 0 : -20);
      // Start fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  return (
    <GestureHandlerRootView className="flex-1">
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Roleplay Chat"
        onBackPress={() => router.replace('/')}
        onMenuPress={() => setDrawerVisible(true)}
      />
      {/* Tabs */}
      <View className="flex-row border-b border-gray-200 mt-2 relative">
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('explore')}
          onLayout={(e) => onTabLayout(e, 'explore')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'explore' ? 'text-indigo-600' : 'text-gray-400'}`}>Explore Scenes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('your')}
          onLayout={(e) => onTabLayout(e, 'your')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'your' ? 'text-indigo-600' : 'text-gray-400'}`}>Your Scenes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex-1 items-center py-3"
          onPress={() => handleTabChange('saved')}
          onLayout={(e) => onTabLayout(e, 'saved')}
        >
          <Text className={`text-base font-semibold ${activeTab === 'saved' ? 'text-indigo-600' : 'text-gray-400'}`}>Saved Phrases</Text>
        </TouchableOpacity>

        {/* Animated tab indicator */}
        <Animated.View 
          className="absolute bottom-0 h-0.5 bg-indigo-600"
          style={{
            transform: [{ translateX: tabIndicatorAnim }],
            width: tabWidths[activeTab] || 0,
          }}
        />
      </View>

      {/* Animated Content Container */}
      <Animated.View 
        className="flex-1"
        style={{
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }]
        }}
      >
        {/* Language toggle and search */}
        {activeTab !== 'saved' && (
      <View className="flex-row items-center mt-6 mx-6">
            <Text className="text-2xl font-bold mr-3">
              {activeTab === 'explore' ? 'Explore Scenes' : activeTab === 'your' ? 'Your Scenes' : 'Saved Phrases'}
            </Text>
        {/* Language toggle */}
        <TouchableOpacity
          className="mr-3"
          activeOpacity={0.8}
          onPress={() => setShowLearn(v => !v)}
        >
          <View
            style={{
              width: 54,
              height: 32,
              borderRadius: 16,
              backgroundColor: showLearn ? '#fff' : '#000',
              borderWidth: 1,
              borderColor: '#000',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: 2,
            }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                position: 'absolute',
                left: showLearn ? 22 : 2,
                top: 1,
              }}
            >
              {showLearn && instructLang && (
                <Image source={{ uri: instructLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
              {!showLearn && learnLang && (
                <Image source={{ uri: learnLang.flag }} style={{ width: 20, height: 20, borderRadius: 10 }} />
              )}
            </View>
        </View>
        </TouchableOpacity>
            </View>
          )}

        {/* Saved Phrases Header */}
        {activeTab === 'saved' && (
          <View className="mt-6 mx-6">
            <Text className="text-2xl font-bold">Saved Phrases</Text>
        </View>
        )}
        
      {/* Search bar */}
        {activeTab !== 'saved' && (
      <View className="mx-6 mt-4 mb-2">
            <View className={`flex-row items-center border border-gray-300 rounded-full px-4 bg-white`} 
                  style={{ borderWidth: 1, paddingVertical: Platform.OS === 'android' ? 8 : 12 }}>
          <Ionicons name="search" size={22} color="#bbb" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search"
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-base"
            placeholderTextColor="#bbb"
                style={Platform.OS === 'android' ? {
                  height: 30,
                  paddingVertical: 0,
                  textAlignVertical: 'center',
                  includeFontPadding: false
                } : {}}
          />
        </View>
      </View>
        )}

        {/* Tag filter - only show if a tag is selected */}
        {activeTab !== 'saved' && selectedTag && (
          <View className="mx-6 mb-2">
            <View className="flex-row items-center">
              <Text className="text-sm font-medium text-gray-600 mr-2">Tag</Text>
              <TouchableOpacity
                className="bg-black rounded px-3 py-1 flex-row items-center"
                onPress={() => setSelectedTag('')}
              >
                <Text className="text-white text-sm font-medium mr-1">{selectedTag}</Text>
                <Ionicons name="close" size={14} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        )}

      {/* Create a scene button for 'Your Scenes' tab */}
      {activeTab === 'your' && (
        <View className="mx-6 mb-2">
          <TouchableOpacity
            className="flex-row items-center bg-indigo-600 rounded-2xl px-5 py-2 w-48"
            onPress={() => router.push('/(features)/(roleplay)/createScene')}
          >
            <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
            <Text className="text-white font-semibold text-base">Create a scene</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Content */}
        {activeTab === 'saved' ? (
          savedPhrasesLoading ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#4f46e5" />
              <Text className="text-gray-600 mt-4">Loading saved phrases...</Text>
            </View>
          ) : savedPhrases.length > 0 ? (
            <FlatList
              data={savedPhrases}
              keyExtractor={item => item.id}
              renderItem={renderSavedPhrase}
              contentContainerStyle={{ paddingVertical: 8, paddingBottom: 100 }}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View className="flex-1 justify-center items-center mb-20">
              <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
                No saved phrases yet
              </Text>
              <Text className="text-gray-600 text-base text-center max-w-xs">
                Save phrases from conversations to review them later
              </Text>
            </View>
          )
        ) : exploreLoading && activeTab === 'explore' ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text className="text-gray-600 mt-4">Loading scenarios...</Text>
        </View>
        ) : filteredScenarios.length > 0 ? (
        <FlatList
            data={filteredScenarios}
          keyExtractor={item => item.$id || item.id}
          contentContainerStyle={{ paddingHorizontal: 3, paddingTop: 2, paddingBottom: 6 }}
            renderItem={({ item }) => {
              // When showLearn is true, show in instruction language (current_instruct)
              // When showLearn is false, show in learning language (current_learn)
              const currentLangCode = showLearn ? current_instruct : current_learn;
              
              const scenarioName = getTranslation(item.scenario_translate, currentLangCode) || item.scenario;
              const yourRole = getTranslation(item.your_role_translate, currentLangCode) || item.your_role;
              const botRole = getTranslation(item.bot_role_translate, currentLangCode) || item.bot_role;

              return (
            <TouchableOpacity
              onPress={() => {
                    router.push({
                      pathname: '/(features)/(roleplay)/[chatID]',
                      params: { chatID: item.$id }
                    });
              }}
              activeOpacity={0.8}
              className="flex-row items-center border-b border-gray-100"
              style={{ minHeight: 100 }}
            >
              <Image
                source={(() => {
                  // Check if scenario has an image ID
                  if (item.scenario_image && APPWRITE_SCENARIO_IMAGE_BUCKET_ID) {
                    const authenticatedUrl = getAuthenticatedScenarioImageUrl(item.scenario_image);
                    if (authenticatedUrl) {
                      return { 
                        uri: authenticatedUrl,
                        cache: Platform.OS === 'android' ? 'force-cache' : 'default'
                      };
                    }
                  }
                  // Fallback to default image
                  return require('@/assets/images/interactive-chat.png');
                })()}
                style={{ width: 90, height: 90, borderRadius: 12, margin: 12 }}
                resizeMode="cover"
                defaultSource={Platform.OS === 'android' ? require('@/assets/images/interactive-chat.png') : undefined}
                fadeDuration={Platform.OS === 'android' ? 300 : 0}
                onError={(error) => {
                  console.log('Scenario image loading error:', error.nativeEvent.error);
                }}
                onLoadStart={() => {
                  if (Platform.OS === 'android') {
                    // Optional: Add loading state handling for Android
                  }
                }}
              />
              <View className="flex-1 py-3 pr-2">
                    <Text className={`font-bold text-gray-800 mb-1 ${getScenarioFontSizes(currentLangCode).nameClass}`}>
                      {removeTrailingPunctuation(scenarioName)}
                </Text>
                <View className="flex-row items-center mt-0.5">
                      <Ionicons name="person" size={16} color="#666" style={{ marginRight: 4 }} />
                  <Text className="text-gray-600 text-sm">
                        {yourRole}
                  </Text>
                </View>
                <View className="flex-row items-center mt-1">
                  <Bot size={16} color="#666" strokeWidth={2} style={{ marginRight: 4 }} />
                  <Text className="text-gray-600 text-sm">
                    {botRole}
                  </Text>
                </View>
                <View className="flex-row items-center mt-2">
                      {item.tags && item.tags.slice(0, 3).map((tag: string, index: number) => (
                        <TouchableOpacity 
                          key={index} 
                          className="bg-gray-100 rounded px-2 py-1 mr-2"
                          onPress={() => setSelectedTag(tag)}
                        >
                      <Text className="text-gray-600 text-xs">{tag}</Text>
                        </TouchableOpacity>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
              );
            }}
        />
      ) : (
        <View className="flex-1 justify-center items-center mb-20">
          <Text className="font-bold text-xl text-gray-900 mb-2 text-center">
            {activeTab === 'explore' ? "No public scenes found" : "You don't have any scenes yet"}
          </Text>
          <Text className="text-gray-600 text-base text-center max-w-xs">
            {activeTab === 'explore' ? "Try again later or create a new scene!" : "Create your first scene or explore ones crafted by others"}
          </Text>
        </View>
      )}

      {/* Pagination for Explore */}
      {activeTab === 'explore' && (
        <View className="flex-row items-center justify-center mb-10 mt-1">
          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 mr-6"
            disabled={explorePage === 0 || exploreLoading}
            onPress={() => setExplorePage(p => Math.max(0, p - 1))}
          >
            <Ionicons name="chevron-back" size={20} color={explorePage === 0 ? '#eee' : '#bbb'} style={{ marginRight: 4 }} />
            <Text className={`text-base font-semibold ${explorePage === 0 ? 'text-gray-300' : 'text-gray-400'}`}>Previous</Text>
          </TouchableOpacity>
          <Text className="text-base text-gray-700 font-medium mx-2">
            Page {exploreTotal === 0 ? 1 : explorePage + 1} of {Math.max(1, Math.ceil(exploreTotal / 10))}
          </Text>
          <TouchableOpacity
            className="flex-row items-center border border-gray-200 rounded-xl px-4 py-1.5 ml-6"
            disabled={exploreLoading || (explorePage + 1) * 10 >= exploreTotal}
            onPress={() => setExplorePage(p => p + 1)}
          >
            <Text className={`text-base font-semibold ${(explorePage + 1) * 10 >= exploreTotal ? 'text-gray-300' : 'text-indigo-600'} mr-1`}>Next</Text>
            <Ionicons name="chevron-forward" size={20} color={(explorePage + 1) * 10 >= exploreTotal ? '#eee' : '#6366f1'} />
          </TouchableOpacity>
        </View>
      )}
      </Animated.View>

      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onNavigate={() => setDrawerVisible(false)}
        username="@impossibleSunrise"
      />

        {/* Custom Alert */}
        <CustomAlert
          visible={alertConfig.visible}
          type={alertConfig.type}
          title={alertConfig.title}
          text={alertConfig.text}
          showCancel={true}
          onClose={() => setAlertConfig(prev => ({ ...prev, visible: false }))}
          onConfirm={alertConfig.onConfirm}
          onCancel={alertConfig.onCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
      />
    </View>
    </GestureHandlerRootView>
  );
};

export default Roleplay;