import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { LanguageSpeechTest, SPEECH_ASSESSMENT_LANGUAGES } from '@/constants/speechAssess';
import { databases, fetchWithJwt, storage } from '@/lib/appwrite';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { ID, Query } from 'react-native-appwrite';
import { SafeAreaView } from 'react-native-safe-area-context';

const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_SPEECH_DEMO_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID;
const APPWRITE_SPEECH_ASSESS_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_SPEECH_ASSESS_BUCKET_ID;
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

interface SpeechDemoDocument {
  $id: string;
  language_code: string;
  sentence_index: number;
  sentence_text: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  phonetic_guide?: string;
  demo_audio_id?: string;
  demo_turtle_audio_id?: string;
  voice_name?: string;
  voice_label?: string;
  voice_gender?: string;
}

export default function SpeechDemo() {
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageSpeechTest | null>(null);
  const [sentences, setSentences] = useState<SpeechDemoDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [generatingAudio, setGeneratingAudio] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  
  const player = useAudioPlayer();
  const playerStatus = useAudioPlayerStatus(player);

  // Fetch sentences for selected language
  const fetchSentences = async (languageCode: string) => {
    if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_SPEECH_DEMO_COLLECTION_ID) {
      console.error('❌ [DB] Missing environment variables:');
      console.error('APPWRITE_RESOURCE_DATABASE_ID:', APPWRITE_RESOURCE_DATABASE_ID);
      console.error('APPWRITE_SPEECH_DEMO_COLLECTION_ID:', APPWRITE_SPEECH_DEMO_COLLECTION_ID);
      Alert.alert('Error', 'Database configuration missing. Please set up EXPO_PUBLIC_APPWRITE_SPEECH_DEMO_COLLECTION_ID in your environment.');
      return;
    }

    try {
      setLoading(true);
      console.log(`📋 [DB] Fetching sentences for language: ${languageCode}`);
      
      const response = await databases.listDocuments(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_SPEECH_DEMO_COLLECTION_ID,
        [
          Query.equal('language_code', languageCode),
          Query.orderAsc('sentence_index')
        ]
      );
      
      console.log(`✅ [DB] Found ${response.documents.length} sentences for ${languageCode}`);
      setSentences(response.documents as unknown as SpeechDemoDocument[]);
    } catch (error) {
      console.error('❌ [DB] Failed to fetch sentences:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      Alert.alert(
        'Database Error', 
        `Failed to fetch sentences: ${errorMessage}\n\nMake sure the collection exists and has the correct schema.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Refresh data
  const onRefresh = async () => {
    if (!selectedLanguage) return;
    setRefreshing(true);
    await fetchSentences(selectedLanguage.code);
    setRefreshing(false);
  };

  // Populate collection with data from constants
  const populateCollectionFromConstants = async () => {
    if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_SPEECH_DEMO_COLLECTION_ID) {
      Alert.alert('Error', 'Database configuration missing');
      return;
    }

    try {
      setLoading(true);
      console.log('🔍 [SEED] Checking existing languages...');

      // Get all existing language codes in the database
      const existingResponse = await databases.listDocuments(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_SPEECH_DEMO_COLLECTION_ID,
        [Query.select(['language_code'])]
      );

      const existingLanguageCodes = new Set(
        existingResponse.documents.map((doc: any) => doc.language_code)
      );

      // Filter languages that don't exist yet
      const missingLanguages = SPEECH_ASSESSMENT_LANGUAGES.filter(
        language => !existingLanguageCodes.has(language.code)
      );

      setLoading(false);

      if (missingLanguages.length === 0) {
        Alert.alert(
          'All Languages Already Exist',
          'All languages are already populated in the database. No new documents needed.',
          [{ text: 'OK' }]
        );
        return;
      }

      const totalDocuments = missingLanguages.length * 10;
      const missingLanguageNames = missingLanguages.map(lang => lang.label).join(', ');

      Alert.alert(
        'Populate Missing Languages',
        `Found ${missingLanguages.length} languages not yet in database:\n\n${missingLanguageNames}\n\nThis will create ${totalDocuments} documents (${missingLanguages.length} languages × 10 sentences). Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: async () => {
              try {
                setLoading(true);
                let createdCount = 0;
                let errorCount = 0;

                console.log('🌱 [SEED] Starting to populate missing languages...');

                for (const language of missingLanguages) {
                  console.log(`📝 [SEED] Processing ${language.label} (${language.code})...`);

                  for (let i = 0; i < language.sentences.length; i++) {
                    const sentence = language.sentences[i];
                    const documentId = `${language.code}_${i}`;

                    try {
                      await databases.createDocument(
                        APPWRITE_RESOURCE_DATABASE_ID,
                        APPWRITE_SPEECH_DEMO_COLLECTION_ID,
                        documentId,
                        {
                          language_code: language.code,
                          sentence_index: i,
                          sentence_text: sentence.text,
                          difficulty: sentence.difficulty,
                          phonetic_guide: sentence.phonetic || null,
                          demo_audio_id: null,
                          demo_turtle_audio_id: null,
                          voice_name: null,
                          voice_label: null,
                          voice_gender: null
                        }
                      );
                      createdCount++;
                      console.log(`✅ [SEED] Created ${documentId}`);
                    } catch (error) {
                      errorCount++;
                      console.error(`❌ [SEED] Failed to create ${documentId}:`, error);
                    }
                  }
                }

                console.log(`🎉 [SEED] Completed! Created: ${createdCount}, Errors: ${errorCount}`);
                
                Alert.alert(
                  'Population Complete',
                  `Successfully created ${createdCount} documents for ${missingLanguages.length} languages.\nErrors: ${errorCount}`,
                  [{ text: 'OK', onPress: () => selectedLanguage && fetchSentences(selectedLanguage.code) }]
                );
              } catch (error) {
                console.error('❌ [SEED] Population failed:', error);
                Alert.alert('Error', 'Failed to populate collection');
              } finally {
                setLoading(false);
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('❌ [SEED] Failed to check existing languages:', error);
      Alert.alert('Error', 'Failed to check existing languages in database');
      setLoading(false);
    }
  };

  // Get or assign voice for sentence
  const getVoiceForSentence = (languageCode: string): { voiceName: string; voiceLabel: string; voiceGender: string } => {
    const langConfig = GOOGLE_TTS_CHIRP_CODES[languageCode as keyof typeof GOOGLE_TTS_CHIRP_CODES];
    if (!langConfig || !langConfig.voices || langConfig.voices.length === 0) {
      return { 
        voiceName: 'en-US-Neural2-D', 
        voiceLabel: 'Default',
        voiceGender: 'Neutral'
      };
    }

    const randomIndex = Math.floor(Math.random() * langConfig.voices.length);
    const selectedVoice = langConfig.voices[randomIndex];
    
    return {
      voiceName: selectedVoice.voice,
      voiceLabel: selectedVoice.name,
      voiceGender: selectedVoice.gender || 'Neutral'
    };
  };

  // Generate TTS audio
  const generateTTSAudio = async (
    text: string, 
    languageCode: string, 
    voiceName: string,
    isSlowSpeed: boolean = false
  ): Promise<string | null> => {
    try {
      const langConfig = GOOGLE_TTS_CHIRP_CODES[languageCode as keyof typeof GOOGLE_TTS_CHIRP_CODES];
      if (!langConfig) {
        throw new Error(`No TTS config found for language: ${languageCode}`);
      }

      const requestBody = {
        text,
        langCode: langConfig.languageCode,
        voiceName: voiceName,
        speakingRate: isSlowSpeed ? 0.6 : 1.0,
      };

      console.log(`🎵 [TTS] Generating ${isSlowSpeed ? 'turtle' : 'normal'} audio:`, requestBody);

      const response = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`TTS API Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
      }

      const data = await response.json();
      if (!data.audioContent) {
        throw new Error('No audio content received');
      }

      // Save to local cache
      const audioId = ID.unique();
      const localAudioFile = (FileSystem.cacheDirectory || '') + `${audioId}.mp3`;
      
      await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { 
        encoding: FileSystem.EncodingType.Base64 
      });

      return localAudioFile;
    } catch (error) {
      console.error('TTS Generation failed:', error);
      return null;
    }
  };

  // Upload audio to storage
  const uploadAudioToStorage = async (localFilePath: string, filename: string): Promise<string | null> => {
    try {
      if (!APPWRITE_SPEECH_ASSESS_BUCKET_ID) {
        throw new Error('Storage bucket not configured');
      }

      const fileInfo = await FileSystem.getInfoAsync(localFilePath, { size: true });
      if (!fileInfo.exists || !fileInfo.size) {
        throw new Error('Audio file not found or empty');
      }

      const fileId = ID.unique();
      const fileObject = {
        name: filename,
        type: 'audio/mpeg',
        size: fileInfo.size,
        uri: localFilePath
      };

      await storage.createFile(APPWRITE_SPEECH_ASSESS_BUCKET_ID, fileId, fileObject);
      return fileId;
    } catch (error) {
      console.error('Upload failed:', error);
      return null;
    }
  };

  // Generate and upload audio for a sentence
  const handleGenerateAudio = async (sentence: SpeechDemoDocument, isSlowSpeed: boolean) => {
    const audioKey = `${sentence.$id}_${isSlowSpeed ? 'turtle' : 'normal'}`;
    setGeneratingAudio(audioKey);

    try {
      // Assign voice if not already assigned
      let voiceName = sentence.voice_name;
      let voiceLabel = sentence.voice_label;
      let voiceGender = sentence.voice_gender;

      if (!voiceName) {
        const voiceInfo = getVoiceForSentence(sentence.language_code);
        voiceName = voiceInfo.voiceName;
        voiceLabel = voiceInfo.voiceLabel;
        voiceGender = voiceInfo.voiceGender;

        console.log(`🎭 [DB] Updating sentence ${sentence.$id} with voice info:`, {
          voice_name: voiceName,
          voice_label: voiceLabel,
          voice_gender: voiceGender
        });

        // Update document with voice info
        try {
          await databases.updateDocument(
            APPWRITE_RESOURCE_DATABASE_ID!,
            APPWRITE_SPEECH_DEMO_COLLECTION_ID!,
            sentence.$id,
            {
              voice_name: voiceName,
              voice_label: voiceLabel,
              voice_gender: voiceGender
            }
          );
          console.log(`✅ [DB] Voice info updated successfully for ${sentence.$id}`);
        } catch (voiceUpdateError) {
          console.error(`❌ [DB] Failed to update voice info for ${sentence.$id}:`, voiceUpdateError);
          // Continue anyway - voice assignment isn't critical
        }
      }

      console.log(`🎵 [AUDIO] Starting audio generation for sentence ${sentence.$id} (${isSlowSpeed ? 'turtle' : 'normal'})`);

      // Generate TTS audio
      const localFilePath = await generateTTSAudio(
        sentence.sentence_text,
        sentence.language_code,
        voiceName,
        isSlowSpeed
      );

      if (!localFilePath) {
        throw new Error('Failed to generate audio');
      }

      console.log(`📤 [STORAGE] Uploading audio for sentence ${sentence.$id}`);

      // Upload to storage
      setUploadingAudio(audioKey);
      const filename = `${sentence.language_code}_${sentence.sentence_index}_${isSlowSpeed ? 'turtle' : 'normal'}.mp3`;
      const fileId = await uploadAudioToStorage(localFilePath, filename);

      if (!fileId) {
        throw new Error('Failed to upload audio');
      }

      console.log(`✅ [STORAGE] Audio uploaded successfully: ${fileId}`);

      // Update document with audio file ID
      const updateData = isSlowSpeed 
        ? { demo_turtle_audio_id: fileId }
        : { demo_audio_id: fileId };

      console.log(`💾 [DB] Updating sentence ${sentence.$id} with audio file ID:`, updateData);

      try {
        await databases.updateDocument(
          APPWRITE_RESOURCE_DATABASE_ID!,
          APPWRITE_SPEECH_DEMO_COLLECTION_ID!,
          sentence.$id,
          updateData
        );
        console.log(`✅ [DB] Audio file ID updated successfully for ${sentence.$id}`);
      } catch (audioUpdateError) {
        console.error(`❌ [DB] Failed to update audio file ID for ${sentence.$id}:`, audioUpdateError);
        throw new Error(`Database update failed: ${audioUpdateError instanceof Error ? audioUpdateError.message : 'Unknown error'}`);
      }

      console.log(`🔄 [DB] Refreshing sentences for ${sentence.language_code}`);

      // Refresh sentences to show updated data
      await fetchSentences(sentence.language_code);

      // Clean up local file
      await FileSystem.deleteAsync(localFilePath, { idempotent: true });

    } catch (error) {
      console.error('Audio generation failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('Error', `Failed to generate audio: ${errorMessage}`);
    } finally {
      setGeneratingAudio(null);
      setUploadingAudio(null);
    }
  };

  // Generate all audio for selected language
  const handleGenerateAllAudio = async () => {
    if (!selectedLanguage || sentences.length === 0) return;

    const pendingSentences = sentences.filter(s => !s.demo_audio_id || !s.demo_turtle_audio_id);
    
    Alert.alert(
      'Generate All Audio',
      `This will generate ${pendingSentences.length * 2} audio files. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Continue', 
          onPress: async () => {
            for (const sentence of pendingSentences) {
              if (!sentence.demo_audio_id) {
                await handleGenerateAudio(sentence, false);
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
              if (!sentence.demo_turtle_audio_id) {
                await handleGenerateAudio(sentence, true);
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            Alert.alert('Complete', 'All audio files generated!');
          }
        }
      ]
    );
  };

  // Play demo audio
  const playDemoAudio = async (sentence: SpeechDemoDocument, isSlowSpeed: boolean) => {
    const audioKey = `${sentence.$id}_${isSlowSpeed ? 'turtle' : 'normal'}`;
    
    if (playingAudio === audioKey) {
      player.pause();
      setPlayingAudio(null);
      return;
    }

    try {
      setPlayingAudio(audioKey);
      
      // Use existing audio file if available, otherwise generate preview
      const existingFileId = isSlowSpeed ? sentence.demo_turtle_audio_id : sentence.demo_audio_id;
      
      if (existingFileId) {
        // Play from storage
        const audioUrl = `${process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${APPWRITE_SPEECH_ASSESS_BUCKET_ID}/files/${existingFileId}/view?project=${process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID}`;
        await player.replace({ uri: audioUrl });
        await player.play();
      } else {
        // Generate preview audio
        const voiceName = sentence.voice_name || getVoiceForSentence(sentence.language_code).voiceName;
        const localFilePath = await generateTTSAudio(
          sentence.sentence_text,
          sentence.language_code,
          voiceName,
          isSlowSpeed
        );

        if (localFilePath) {
          await player.replace({ uri: localFilePath });
          await player.play();
        }
      }
    } catch (error) {
      console.error('Failed to play audio:', error);
      setPlayingAudio(null);
    }
  };

  // Monitor audio status
  useEffect(() => {
    if (playerStatus?.isLoaded === false && playingAudio) {
      setPlayingAudio(null);
    }
  }, [playerStatus?.isLoaded, playingAudio]);

  // Load sentences when language changes
  useEffect(() => {
    if (selectedLanguage) {
      fetchSentences(selectedLanguage.code);
    }
  }, [selectedLanguage]);

  // Calculate progress
  const getProgress = () => {
    if (sentences.length === 0) return { completed: 0, total: 0 };
    
    const completed = sentences.filter(s => s.demo_audio_id && s.demo_turtle_audio_id).length;
    return { completed: completed * 2, total: sentences.length * 2 };
  };

  const progress = getProgress();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-3">
        <Text className="text-xl font-bold text-gray-900">Speech Demo Generator</Text>
        <Text className="text-sm text-gray-600 mt-1">
          Generate and upload demo audio for speech assessment
        </Text>
        
        {/* Progress */}
        {progress.total > 0 && (
          <View className="mt-2">
            <Text className="text-sm text-indigo-600">
              {progress.completed}/{progress.total} files uploaded
            </Text>
          </View>
        )}

        {/* Populate Button - Show when no data */}
        {sentences.length === 0 && selectedLanguage && !loading && (
          <TouchableOpacity
            onPress={populateCollectionFromConstants}
            className="mt-2 bg-blue-500 px-3 py-2 rounded-lg"
          >
            <Text className="text-white font-medium text-sm">Populate Collection from Constants</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Language Selection */}
        <View className="bg-white mx-4 mt-4 rounded-xl border border-gray-200 p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Select Language</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SPEECH_ASSESSMENT_LANGUAGES.map((language) => (
              <TouchableOpacity
                key={language.code}
                onPress={() => setSelectedLanguage(language)}
                className={`mr-3 px-4 py-2 rounded-lg border ${
                  selectedLanguage?.code === language.code
                    ? 'bg-indigo-500 border-indigo-500'
                    : 'bg-gray-100 border-gray-200'
                }`}
              >
                <Text className={`font-medium ${
                  selectedLanguage?.code === language.code
                    ? 'text-white'
                    : 'text-gray-700'
                }`}>
                  {language.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Sentences List */}
        {selectedLanguage && (
          <View className="bg-white mx-4 mt-4 rounded-xl border border-gray-200 p-4">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-gray-900">
                {selectedLanguage.label} Demo Audio
              </Text>
              <TouchableOpacity
                onPress={handleGenerateAllAudio}
                className="bg-green-500 px-4 py-2 rounded-lg"
                disabled={loading}
              >
                <Text className="text-white font-medium">Generate All</Text>
              </TouchableOpacity>
            </View>

            {loading ? (
              <View className="py-8">
                <ActivityIndicator size="large" color="#6366f1" />
                <Text className="text-center text-gray-600 mt-2">Loading sentences...</Text>
              </View>
            ) : (
              sentences.map((sentence, index) => (
                <View key={sentence.$id} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <Text className="text-sm text-gray-600 mb-1">
                    Sentence {sentence.sentence_index + 1} • {sentence.difficulty}
                    {sentence.voice_label && (
                      <Text className="text-purple-600"> • Voice: {sentence.voice_label}</Text>
                    )}
                  </Text>
                  
                  <Text className="text-base font-medium text-gray-900 mb-2">
                    {sentence.sentence_text}
                  </Text>
                  
                  {sentence.phonetic_guide && (
                    <Text className="text-sm text-indigo-600 mb-3">
                      {sentence.phonetic_guide}
                    </Text>
                  )}

                  {/* Audio Controls */}
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row space-x-2">
                      {/* Normal Speed */}
                      <TouchableOpacity
                        onPress={() => playDemoAudio(sentence, false)}
                        className="flex-row items-center bg-blue-500 px-3 py-2 rounded-lg"
                      >
                        <Ionicons 
                          name={playingAudio === `${sentence.$id}_normal` ? "pause" : "play"} 
                          size={16} 
                          color="white" 
                        />
                        <Text className="text-white font-medium ml-1">Normal</Text>
                      </TouchableOpacity>

                      {/* Turtle Speed */}
                      <TouchableOpacity
                        onPress={() => playDemoAudio(sentence, true)}
                        className="flex-row items-center bg-orange-500 px-3 py-2 rounded-lg"
                      >
                        <Ionicons 
                          name={playingAudio === `${sentence.$id}_turtle` ? "pause" : "play"} 
                          size={16} 
                          color="white" 
                        />
                        <Text className="text-white font-medium ml-1">Turtle</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Upload Buttons */}
                    <View className="flex-row space-x-2">
                      <TouchableOpacity
                        onPress={() => handleGenerateAudio(sentence, false)}
                        disabled={generatingAudio !== null || uploadingAudio !== null}
                        className={`px-3 py-2 rounded-lg ${
                          sentence.demo_audio_id
                            ? 'bg-green-500'
                            : 'bg-indigo-500'
                        } ${generatingAudio !== null || uploadingAudio !== null ? 'opacity-50' : ''}`}
                      >
                        {generatingAudio === `${sentence.$id}_normal` ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : uploadingAudio === `${sentence.$id}_normal` ? (
                          <View className="flex-row items-center">
                            <ActivityIndicator size="small" color="white" />
                            <Text className="text-white text-xs ml-1">Upload</Text>
                          </View>
                        ) : (
                          <Text className="text-white font-medium">
                            {sentence.demo_audio_id ? '✓ Normal' : 'Upload Normal'}
                          </Text>
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleGenerateAudio(sentence, true)}
                        disabled={generatingAudio !== null || uploadingAudio !== null}
                        className={`px-3 py-2 rounded-lg ${
                          sentence.demo_turtle_audio_id
                            ? 'bg-green-500'
                            : 'bg-orange-500'
                        } ${generatingAudio !== null || uploadingAudio !== null ? 'opacity-50' : ''}`}
                      >
                        {generatingAudio === `${sentence.$id}_turtle` ? (
                          <ActivityIndicator size="small" color="white" />
                        ) : uploadingAudio === `${sentence.$id}_turtle` ? (
                          <View className="flex-row items-center">
                            <ActivityIndicator size="small" color="white" />
                            <Text className="text-white text-xs ml-1">Upload</Text>
                          </View>
                        ) : (
                          <Text className="text-white font-medium">
                            {sentence.demo_turtle_audio_id ? '✓ Turtle' : 'Upload Turtle'}
                          </Text>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
} 