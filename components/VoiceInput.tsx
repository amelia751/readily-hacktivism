import { useAudioRecorder } from '@siteed/expo-audio-studio';
import * as FileSystem from 'expo-file-system';
import { Mic, Square } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

const AZURE_SPEECH_PROXY = 'https://readily-azure-stt.deno.dev';

// Azure locale mapping for supported languages
const AZURE_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
  it: 'it-IT',
  ja: 'ja-JP',
  ko: 'ko-KR',
  ru: 'ru-RU',
  vi: 'vi-VN',
  id: 'id-ID',
  nl: 'nl-NL',
  pl: 'pl-PL',
  pt: 'pt-PT',
  hi: 'hi-IN',
  gu: 'gu-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  zh: 'zh-CN',
  'zh-CN': 'zh-CN',
  ar: 'ar-SA',
  uk: 'uk-UA',
  tr: 'tr-TR',
  th: 'th-TH',
  sv: 'sv-SE',
  fi: 'fi-FI',
};

interface VoiceInputProps {
  onTranscript: (transcript: string) => void;
  language: string;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export default function VoiceInput({ onTranscript, language, disabled = false, size = 'medium' }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  
  const { startRecording, stopRecording } = useAudioRecorder();

  // Recording duration timer
  React.useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const handleRecordPress = async () => {
    if (disabled) return;

    if (isRecording) {
      // Stop recording and process
      await handleStopRecording();
    } else {
      // Start recording
      await handleStartRecording();
    }
  };

  const handleStartRecording = async () => {
    try {
      await startRecording({
        sampleRate: 16000,
        channels: 1,
        encoding: 'pcm_16bit'
      });
      setIsRecording(true);
      setRecordingDuration(0);
    } catch (error) {
      // console.error('Failed to start recording:', error);
    }
  };

  const handleStopRecording = async () => {
    if (!isRecording) return;

    setIsProcessing(true);
    try {
      const audio = await stopRecording();
      setIsRecording(false);

      if (!audio?.fileUri) {
        throw new Error('No recording found');
      }

      // Process the audio through STT
      const transcript = await processAudioToText(audio.fileUri, language);
      if (transcript && transcript.trim()) {
        onTranscript(transcript.trim());
      }
    } catch (error) {
      // console.error('Failed to process recording:', error);
    } finally {
      setIsProcessing(false);
      setRecordingDuration(0);
    }
  };

  const processAudioToText = async (audioUri: string, language: string): Promise<string | null> => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(audioUri);
      
      const fileBlob = {
        uri: fileInfo.uri,
        type: 'audio/wav',
        name: 'audio.wav'
      } as any;

      const formData = new FormData();
      formData.append('audio', fileBlob);
      
      // Map to Azure locale code if available
      const azureLang = AZURE_LOCALE_MAP[language] || language;
      formData.append('language', azureLang);

      const response = await fetch(AZURE_SPEECH_PROXY, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`STT request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.transcript || null;
    } catch (error) {
      // console.error('STT processing error:', error);
      return null;
    }
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getButtonSize = () => {
    switch (size) {
      case 'small': return { padding: 8, iconSize: 16 };
      case 'large': return { padding: 16, iconSize: 24 };
      default: return { padding: 12, iconSize: 20 };
    }
  };

  const buttonConfig = getButtonSize();
  const isActive = isRecording || isProcessing;

  return (
    <View className="items-center">
      <TouchableOpacity
        onPress={handleRecordPress}
        disabled={disabled || isProcessing}
        className={`rounded-full ${
          isRecording 
            ? 'bg-red-500' 
            : isProcessing 
              ? 'bg-gray-400' 
              : 'bg-black'
        } ${disabled ? 'opacity-50' : ''}`}
        style={{ 
          padding: buttonConfig.padding,
          opacity: (disabled || isProcessing) ? 0.5 : 1
        }}
        activeOpacity={0.7}
      >
        {isProcessing ? (
          <ActivityIndicator size={buttonConfig.iconSize} color="white" />
        ) : isRecording ? (
          <Square size={buttonConfig.iconSize} color="white" fill="white" />
        ) : (
          <Mic size={buttonConfig.iconSize} color="white" strokeWidth={2} />
        )}
      </TouchableOpacity>
      
      {/* Recording duration indicator */}
      {isRecording && (
        <View className="mt-1 bg-red-500 px-2 py-1 rounded-full">
          <Text className="text-white text-xs font-medium">
            {formatDuration(recordingDuration)}
          </Text>
        </View>
      )}
      

    </View>
  );
} 