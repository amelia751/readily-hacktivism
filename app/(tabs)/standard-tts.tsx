import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
import { fetchWithJwt } from '@/lib/appwrite';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

export default function StandardTTSTest() {
  const [text, setText] = useState('Hello world! This is a test of the Google TTS voices.');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [loading, setLoading] = useState(false);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [currentVoice, setCurrentVoice] = useState<string>('');
  
  const player = useAudioPlayer();
  const playerStatus = useAudioPlayerStatus(player);

  // Get all available languages and their details
  const languages = Object.entries(GOOGLE_TTS_STANDARD_CODES).map(([key, config]) => ({
    key,
    languageCode: config.languageCode,
    voice: config.voice,
    displayName: getLanguageDisplayName(key),
  }));

  function getLanguageDisplayName(langCode: string): string {
    const names: { [key: string]: string } = {
      'en': 'English (US)',
      'es': 'Spanish (Spain)',
      'fr': 'French (France)',
      'de': 'German (Germany)',
      'ja': 'Japanese (Japan)',
      'it': 'Italian (Italy)',
      'ko': 'Korean (South Korea)',
      'zh-CN': 'Chinese (Mandarin)',
      'ru': 'Russian (Russia)',
      'hi': 'Hindi (India)',
      'pt': 'Portuguese (Portugal)',
      'nl': 'Dutch (Netherlands)',
      'vi': 'Vietnamese (Vietnam)',
      'tr': 'Turkish (Turkey)',
      'id': 'Indonesian (Indonesia)',
      'pl': 'Polish (Poland)',
      'ar': 'Arabic (XA)',
      'th': 'Thai (Thailand)',
      'sw': 'Swahili (Kenya)',
    };
    return names[langCode] || langCode;
  }

  const testVoice = async (langKey: string) => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to test');
      return;
    }

    setLoading(true);
    setAudioUri(null);
    setCurrentVoice('');

    try {
      const config = GOOGLE_TTS_STANDARD_CODES[langKey as keyof typeof GOOGLE_TTS_STANDARD_CODES];
      if (!config) {
        throw new Error(`No configuration found for language: ${langKey}`);
      }

      console.log('🎵 Testing TTS voice:', {
        language: langKey,
        languageCode: config.languageCode,
        voice: config.voice,
        text: text.slice(0, 50) + '...'
      });

      const response = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text,
          langCode: config.languageCode,
          voiceName: config.voice,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      if (!data.audioContent) {
        throw new Error('No audio content received from TTS API');
      }

      // Save audio to local cache
      if (!FileSystem.cacheDirectory) {
        throw new Error('No cache directory available');
      }

      const fileName = `tts-test-${langKey}-${Date.now()}.mp3`;
      const localAudioFile = FileSystem.cacheDirectory + fileName;
      
      await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, {
        encoding: FileSystem.EncodingType.Base64
      });

      console.log('✅ Audio saved to:', localAudioFile);
      
      setAudioUri(localAudioFile);
      setCurrentVoice(`${getLanguageDisplayName(langKey)} (${config.voice})`);
      
      // Auto-play the generated audio
      player.replace({ uri: localAudioFile });
      
    } catch (error) {
      console.error('❌ TTS generation failed:', error);
      Alert.alert(
        'TTS Error',
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    } finally {
      setLoading(false);
    }
  };

  const playCurrentAudio = () => {
    if (audioUri) {
      if (playerStatus.isLoaded) {
        if (playerStatus.playing) {
          player.pause();
        } else {
          player.play();
        }
      } else {
        player.replace({ uri: audioUri });
      }
    }
  };

  const testAllVoices = async () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Please enter some text to test');
      return;
    }

    Alert.alert(
      'Test All Voices',
      `This will generate audio for ${languages.length} voices. This may take a while. Continue?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: async () => {
            for (const lang of languages) {
              await testVoice(lang.key);
              // Small delay between requests
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      {/* Header */}
      <View style={{
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
      }}>
        <Text style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: '#333',
          textAlign: 'center'
        }}>
          Standard TTS Voice Tester
        </Text>
        <Text style={{
          fontSize: 14,
          color: '#666',
          textAlign: 'center',
          marginTop: 4
        }}>
          Test all {languages.length} Neural2 voices
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {/* Text Input */}
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 12,
          padding: 16,
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}>
          <Text style={{
            fontSize: 16,
            fontWeight: '600',
            color: '#333',
            marginBottom: 12
          }}>
            Text to Synthesize
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: '#ddd',
              borderRadius: 8,
              padding: 12,
              fontSize: 16,
              minHeight: 100,
              textAlignVertical: 'top'
            }}
            value={text}
            onChangeText={setText}
            placeholder="Enter text to convert to speech..."
            multiline
          />
        </View>

        {/* Current Audio Player */}
        {audioUri && currentVoice && (
          <View style={{
            backgroundColor: '#fff',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
          }}>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: '#333',
              marginBottom: 8
            }}>
              Currently Playing: {currentVoice}
            </Text>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#007AFF',
                borderRadius: 8,
                padding: 12,
                justifyContent: 'center'
              }}
              onPress={playCurrentAudio}
            >
              <Ionicons
                name={playerStatus.playing ? 'pause' : 'play'}
                size={20}
                color="#fff"
                style={{ marginRight: 8 }}
              />
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                {playerStatus.playing ? 'Pause' : 'Play'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Test All Button */}
        <TouchableOpacity
          style={{
            backgroundColor: '#FF6B35',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onPress={testAllVoices}
          disabled={loading}
        >
          <Ionicons name="volume-high" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
            Test All {languages.length} Voices
          </Text>
        </TouchableOpacity>

        {/* Language Grid */}
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 12,
          padding: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: '#333',
            marginBottom: 16,
            textAlign: 'center'
          }}>
            Individual Voice Testing
          </Text>
          
          {languages.map((lang) => (
            <TouchableOpacity
              key={lang.key}
              style={{
                borderWidth: 1,
                borderColor: selectedLanguage === lang.key ? '#007AFF' : '#ddd',
                borderRadius: 8,
                padding: 12,
                marginBottom: 8,
                backgroundColor: selectedLanguage === lang.key ? '#f0f8ff' : '#fff',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
              onPress={() => {
                setSelectedLanguage(lang.key);
                testVoice(lang.key);
              }}
              disabled={loading}
            >
              <View style={{ flex: 1 }}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: '#333',
                  marginBottom: 2
                }}>
                  {lang.displayName}
                </Text>
                <Text style={{
                  fontSize: 12,
                  color: '#666'
                }}>
                  {lang.voice}
                </Text>
                <Text style={{
                  fontSize: 11,
                  color: '#999'
                }}>
                  {lang.languageCode}
                </Text>
              </View>
              
              {loading && selectedLanguage === lang.key ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : (
                <Ionicons name="play-circle" size={24} color="#007AFF" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Voice Info */}
        <View style={{
          backgroundColor: '#f8f9fa',
          borderRadius: 8,
          padding: 16,
          marginTop: 20,
        }}>
          <Text style={{
            fontSize: 14,
            color: '#666',
            textAlign: 'center',
            lineHeight: 20
          }}>
            This interface tests all {languages.length} Neural2 voices from Google Cloud Text-to-Speech.
            Neural2 voices provide the highest quality synthetic speech with natural-sounding pronunciation.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 