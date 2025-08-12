import SecondaryHeader from '@/components/secondaryHeader';
import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { fetchWithJwt } from '@/lib/appwrite';
import { useCourse } from '@/lib/queries';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Camera as CameraIcon, Check, ChevronDown, Copy, Image as ImageIcon, Languages, RotateCcw } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import CustomAlert from '../../../components/ui/CustomAlert';

const GOOGLE_VISION_URL = 'https://readily-google-vision.deno.dev';
const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';

interface DetectedText {
  id: string;
  text: string;
  boundingBox: {
    vertices: Array<{x: number; y: number}>;
  } | null;
  confidence?: number;
}

interface Language {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
}

interface VisionAPIResponse {
  fullText: string;
  textAnnotations: Array<{
    id: string;
    text: string;
    boundingBox: {
      vertices: Array<{x: number; y: number}>;
    } | null;
    confidence?: number;
  }>;
  pages: any[];
  rawResponse: any;
}

interface Translation {
  id: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: string;
  allTokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  audioID?: string;
  voice?: string;
  saved?: boolean;
  docId?: string;
}

// Create source languages array with auto-detect option
const sourceLanguages: Language[] = [
  { code: 'auto', name: 'Auto-detect', flag: '🌐', nativeName: 'Auto-detect' },
  ...LEARN_LANGUAGES.map(lang => ({
    code: lang.code,
    name: lang.label,
    flag: lang.flag,
    nativeName: lang.label
  }))
];

// Create target languages array from NATIVE_LANGUAGES
const targetLanguages: Language[] = NATIVE_LANGUAGES.map(lang => ({
  code: lang.code,
  name: lang.label,
  flag: lang.flag,
  nativeName: lang.label
}));

// Helper function to convert image to base64 with memory management
async function convertImageToBase64(imageUri: string): Promise<string> {
  let base64: string = '';
  
  try {
    // Check if file exists first
    const fileInfo = await FileSystem.getInfoAsync(imageUri);
    if (!fileInfo.exists) {
      throw new Error('Image file does not exist');
    }
    
    // Check file size to prevent memory issues (limit to 10MB)
    if (fileInfo.size && fileInfo.size > 10 * 1024 * 1024) {
      throw new Error('Image file too large (max 10MB)');
    }
    
    base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    if (!base64 || base64.length === 0) {
      throw new Error('Image file is empty or corrupted');
    }
    
    // Additional size check on base64 string
    if (base64.length > 15 * 1024 * 1024) { // ~15MB base64 limit
      throw new Error('Base64 image too large for processing');
    }
    
    return base64;
  } catch (error) {
    // Clear base64 from memory if it was created
    base64 = '';
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to convert image to base64: ${errorMessage}`);
  }
}

// Helper function to get language hints for Vision API
function getLanguageHints(sourceLanguage: string): string[] {
  // Create comprehensive language map from both constants
  const allLanguages = [...LEARN_LANGUAGES, ...NATIVE_LANGUAGES];
  const languageMap: { [key: string]: string } = {};
  
  // Build language map from all available languages
  allLanguages.forEach(lang => {
    languageMap[lang.code] = lang.code;
  });

  if (sourceLanguage === 'auto') {
    // Return all available language codes for auto-detect
    return Object.values(languageMap);
  }

  return [languageMap[sourceLanguage] || 'en'];
}

// Helper function to get language name for translation
function getLanguageName(code: string): string {
  // Check in both LEARN_LANGUAGES and NATIVE_LANGUAGES
  const learnLang = LEARN_LANGUAGES.find(lang => lang.code === code);
  const nativeLang = NATIVE_LANGUAGES.find(lang => lang.code === code);
  
  // Return the label from either constant, or fallback to code
  return learnLang?.label || nativeLang?.label || code;
}

// Translation function using Gemini AI
async function translateText(text: string, targetLanguage: string): Promise<string> {
  try {
    const targetLangName = getLanguageName(targetLanguage);
    const prompt = `You are a multilingual expert language assistant.

CRITICAL INSTRUCTION: You MUST translate the text to EXACTLY ${targetLanguage} language. Do NOT translate to any other language, even if the text is short or unclear.

IMPORTANT LANGUAGE MAPPING - Translate to the specified target language only:
- ar = Arabic language ONLY
- bn = Bengali language ONLY
- zh-CN = Chinese (Simplified) language ONLY
- nl = Dutch language ONLY
- en = English language ONLY
- fr = French language ONLY
- de = German language ONLY
- gu = Gujarati language ONLY
- hi = Hindi language ONLY
- id = Indonesian language ONLY
- it = Italian language ONLY
- ja = Japanese language ONLY
- kn = Kannada language ONLY
- ko = Korean language ONLY
- ml = Malayalam language ONLY
- mr = Marathi language ONLY
- pl = Polish language ONLY
- pt = Portuguese language ONLY
- ru = Russian language ONLY
- es = Spanish language ONLY
- sw = Swahili language ONLY
- ta = Tamil language ONLY
- te = Telugu language ONLY
- th = Thai language ONLY
- tr = Turkish language ONLY
- uk = Ukrainian language ONLY
- ur = Urdu language ONLY
- vi = Vietnamese language ONLY

TARGET LANGUAGE ENFORCEMENT FOR ${targetLanguage}:
- If ${targetLanguage} is "zh-CN" or contains "Chinese", translate ONLY to Chinese
- If ${targetLanguage} is "en" or contains "English", translate ONLY to English
- If ${targetLanguage} is "es" or contains "Spanish", translate ONLY to Spanish
- If ${targetLanguage} is "fr" or contains "French", translate ONLY to French
- If ${targetLanguage} is "ja" or contains "Japanese", translate ONLY to Japanese
- If ${targetLanguage} is "ko" or contains "Korean", translate ONLY to Korean
- If ${targetLanguage} is "ru" or contains "Russian", translate ONLY to Russian
- If ${targetLanguage} is "de" or contains "German", translate ONLY to German
- If ${targetLanguage} is "hi" or contains "Hindi", translate ONLY to Hindi
- If ${targetLanguage} is "ar" or contains "Arabic", translate ONLY to Arabic
- NEVER translate to a different language than specified

Translate the following text to ${targetLanguage} language (${targetLangName}) ONLY. Return only the translation, no explanations or additional text:

${text}

Target language: ${targetLanguage}
REMINDER: Translate ONLY to ${targetLanguage}, no other language allowed.`;

    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error(`Translation API error: ${response.status}`);
    }

    const data = await response.json();
    return data.reply || data.answer || data.choices?.[0]?.message?.content || 'Translation unavailable';
  } catch (error) {
    throw new Error('Failed to translate text');
  }
}

export default function OCRScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const { data: courseRaw } = useCourse();
  const course = courseRaw || {};
  const [userId, setUserId] = useState<string | null>(null);
  
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [detectedText, setDetectedText] = useState<DetectedText[]>([]);
  const [fullText, setFullText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState(course.current_instruct || 'en');
  const [showSourceLanguages, setShowSourceLanguages] = useState(false);
  const [showTargetLanguages, setShowTargetLanguages] = useState(false);

  // Recent translations state
  const [recentTranslations, setRecentTranslations] = useState<Translation[]>([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(false);

  // Alert state
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const cameraRef = useRef<any>(null);
  const router = useRouter();

  // Memory management - track active operations
  const activeOperationsRef = useRef(new Set<string>());
  const cleanupTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Aggressive memory cleanup function
  const performDeepCleanup = React.useCallback(() => {
    try {
      // Cancel all active operations
      activeOperationsRef.current.clear();
      
      // Clear timeout if exists
      if (cleanupTimeoutRef.current) {
        clearTimeout(cleanupTimeoutRef.current);
        cleanupTimeoutRef.current = null;
      }
      
      // Reset all states to initial values
      setIsCameraActive(true);
      setCapturedImage(null);
      setDetectedText([]);
      setFullText('');
      setTranslatedText('');
      setIsProcessing(false);
      setIsTranslating(false);
      setShowSourceLanguages(false);
      setShowTargetLanguages(false);
      setShowAlert(false);
      setRecentTranslations([]);
      setIsLoadingRecent(false);
      setAlertConfig({
        title: '',
        text: '',
        type: 'info'
      });
      
      // Clear camera ref
      if (cameraRef.current) {
        cameraRef.current = null;
      }
      
      // Force garbage collection hint
      if (global.gc) {
        global.gc();
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  }, []);

  // Reset states on component mount/navigation
  useEffect(() => {
    isMountedRef.current = true;
    performDeepCleanup();

    // Cleanup function with aggressive resource deallocation
    return () => {
      isMountedRef.current = false;
      performDeepCleanup();
      
      // Additional cleanup with slight delay to ensure all operations complete
      cleanupTimeoutRef.current = setTimeout(() => {
        try {
          activeOperationsRef.current.clear();
          if (cameraRef.current) {
            cameraRef.current = null;
          }
        } catch (error) {
          // Ignore cleanup errors
        }
      }, 100);
    };
  }, [performDeepCleanup]);

  // Update target language when course data loads
  useEffect(() => {
    if (course.current_instruct && course.current_instruct !== targetLanguage) {
      setTargetLanguage(course.current_instruct);
    }
  }, [course.current_instruct]);

  // Handle screen focus to reset state on navigation back with memory management
  useFocusEffect(
    React.useCallback(() => {
      isMountedRef.current = true;
      
      // Cancel any ongoing operations
      activeOperationsRef.current.clear();
      
      // Reset critical states when screen comes into focus
      if (isMountedRef.current) {
        setIsProcessing(false);
        setIsTranslating(false);
        setShowSourceLanguages(false);
        setShowTargetLanguages(false);
        setShowAlert(false);
        
        // If we have no captured image, ensure camera is active
        if (!capturedImage) {
          setIsCameraActive(true);
        }
      }

      return () => {
        // Aggressive cleanup on focus lost
        if (isMountedRef.current) {
          activeOperationsRef.current.clear();
          setIsProcessing(false);
          setIsTranslating(false);
          setShowSourceLanguages(false);
          setShowTargetLanguages(false);
          setShowAlert(false);
          
          // Schedule cleanup
          cleanupTimeoutRef.current = setTimeout(() => {
            if (!isMountedRef.current) {
              performDeepCleanup();
            }
          }, 50);
        }
      };
    }, [capturedImage, performDeepCleanup])
  );

  // Function to detect text using Google Vision API with operation tracking
  const detectTextFromImage = async (imageUri: string) => {
    const operationId = `ocr-${Date.now()}`;
    
    try {
      // Check if component is still mounted
      if (!isMountedRef.current) return;
      
      // Track this operation
      activeOperationsRef.current.add(operationId);
      setIsProcessing(true);
      
      // Validate image URI
      if (!imageUri || typeof imageUri !== 'string') {
        throw new Error('Invalid image URI');
      }
      
      // Check if operation was cancelled
      if (!activeOperationsRef.current.has(operationId) || !isMountedRef.current) {
        return;
      }
      
      // Convert image to base64
      const base64Image = await convertImageToBase64(imageUri);
      
      if (!base64Image || !isMountedRef.current) {
        throw new Error('Failed to process image');
      }
      
      // Check if operation was cancelled
      if (!activeOperationsRef.current.has(operationId)) {
        return;
      }
      
      // Get language hints
      const languageHints = getLanguageHints(sourceLanguage);
      
      // Call Google Vision API
      const response = await fetchWithJwt(GOOGLE_VISION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64Image,
          features: [
            {
              type: 'TEXT_DETECTION',
              maxResults: 50
            }
          ],
          imageContext: {
            languageHints
          }
        }),
      });

      // Check if operation was cancelled after API call
      if (!activeOperationsRef.current.has(operationId) || !isMountedRef.current) {
        return;
      }

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        throw new Error(`Vision API error: ${response.status} - ${errorText}`);
      }

      const visionData: VisionAPIResponse = await response.json();
      
      // Final check before updating state
      if (!activeOperationsRef.current.has(operationId) || !isMountedRef.current) {
        return;
      }
      
      // Safely process the response
      if (visionData && visionData.textAnnotations && Array.isArray(visionData.textAnnotations) && visionData.textAnnotations.length > 0) {
        // Skip the first annotation (full text) and process individual words
        const wordAnnotations = visionData.textAnnotations.slice(1);
        
        const processedText: DetectedText[] = wordAnnotations.map((annotation, index) => ({
          id: annotation.id || `text-${index}`,
          text: annotation.text || '',
          boundingBox: annotation.boundingBox || null,
          confidence: annotation.confidence || 0
        }));

        if (isMountedRef.current) {
          setDetectedText(processedText);
          setFullText(visionData.fullText || '');
        }
        
        // Auto-translate if target language is not auto
        if (targetLanguage !== 'auto' && visionData.fullText && isMountedRef.current) {
          try {
            await handleTranslateText(visionData.fullText);
          } catch (translateError) {
            // Don't crash if translation fails, just log it
          }
        }
      } else {
        if (isMountedRef.current) {
          setDetectedText([]);
          setFullText('');
          setTranslatedText('');
          Alert.alert('No Text Detected', 'No text was found in the image. Please try with a clearer image.');
        }
      }
    } catch (error) {
      if (isMountedRef.current) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        Alert.alert('OCR Error', `Failed to detect text from image: ${errorMessage}`);
      }
    } finally {
      // Remove operation tracking and reset state
      activeOperationsRef.current.delete(operationId);
      if (isMountedRef.current) {
        setIsProcessing(false);
      }
    }
  };

  // Function to translate detected text with operation tracking
  const handleTranslateText = async (textToTranslate?: string) => {
    const text = textToTranslate || fullText;
    if (!text || !text.trim() || targetLanguage === 'auto' || !isMountedRef.current) {
      return;
    }

    const operationId = `translate-${Date.now()}`;

    try {
      // Track this operation
      activeOperationsRef.current.add(operationId);
      
      if (isMountedRef.current) {
        setIsTranslating(true);
      }
      
      // Check if operation was cancelled
      if (!activeOperationsRef.current.has(operationId) || !isMountedRef.current) {
        return;
      }
      
      const translation = await translateText(text, targetLanguage);
      
      // Final check before updating state
      if (!activeOperationsRef.current.has(operationId) || !isMountedRef.current) {
        return;
      }
      
      if (translation && translation.trim()) {
        setTranslatedText(translation);
      } else {
        setTranslatedText('Translation not available');
      }
    } catch (error) {
      if (isMountedRef.current) {
        const errorMessage = error instanceof Error ? error.message : 'Translation failed';
        setTranslatedText('');
        Alert.alert('Translation Error', `Failed to translate the text: ${errorMessage}`);
      }
    } finally {
      // Remove operation tracking and reset state
      activeOperationsRef.current.delete(operationId);
      if (isMountedRef.current) {
        setIsTranslating(false);
      }
    }
  };

  // Function to copy text to clipboard
  const handleCopyText = async (text: string) => {
    try {
      await Clipboard.setStringAsync(text);
      setAlertConfig({
        title: 'Success',
        text: 'Text copied to clipboard',
        type: 'success'
      });
      setShowAlert(true);
    } catch (error) {
      setAlertConfig({
        title: 'Error',
        text: 'Failed to copy text',
        type: 'error'
      });
      setShowAlert(true);
    }
  };

  // Handle permission loading state more robustly
  if (!permission) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
        <SecondaryHeader
          icon={require('@/assets/features/scan.png')}
          label="OCR Translator"
          onBackPress={() => router.back()}
        />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text className="text-base text-gray-500 font-inter-regular mt-4">Loading camera permissions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
        <View className="flex-1 items-center justify-center px-8">
          <View className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm max-w-sm">
            <View className="items-center mb-6">
              <View className="w-16 h-16 bg-indigo-100 rounded-full items-center justify-center mb-4">
                <CameraIcon size={32} color="#4f46e5" strokeWidth={2} />
              </View>
              <Text className="text-xl font-bold text-gray-900 font-inter-bold text-center mb-2">
                Camera Access Required
              </Text>
              <Text className="text-base text-gray-600 font-inter-regular text-center leading-6">
                We need camera access to scan and translate text from images. Your privacy is important to us.
              </Text>
            </View>
            <TouchableOpacity
              className="bg-indigo-600 py-4 px-6 rounded-xl items-center"
              onPress={requestPermission}
            >
              <Text className="text-white text-base font-semibold font-inter-semibold">
                Grant Camera Access
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const handleCapture = async () => {
    if (isCameraActive) {
      // Extra safety check for camera ref and permission
      if (!permission || !permission.granted) {
        Alert.alert('Permission Error', 'Camera permission is required to capture images.');
        return;
      }
      
      if (cameraRef.current) {
        try {
          // Double check the camera is still active before taking photo
          if (!isCameraActive) {
            return;
          }
          
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.8,
            base64: false,
          });
          
          if (!photo || !photo.uri) {
            throw new Error('Failed to capture photo');
          }
          
          setCapturedImage(photo.uri);
          setIsCameraActive(false);
          
          // Start OCR processing with error handling
          try {
            await detectTextFromImage(photo.uri);
          } catch (ocrError) {
            // If OCR fails, still show the captured image but show error
            const errorMessage = ocrError instanceof Error ? ocrError.message : 'OCR processing failed';
            Alert.alert('OCR Error', errorMessage);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          Alert.alert('Camera Error', `Failed to capture image: ${errorMessage}`);
          // Reset camera state on error
          setIsCameraActive(true);
          setCapturedImage(null);
        }
      } else {
        Alert.alert('Camera Error', 'Camera is not ready. Please wait a moment and try again.');
      }
    } else {
      // Reset to camera view safely
      try {
        setCapturedImage(null);
        setDetectedText([]);
        setFullText('');
        setTranslatedText('');
        setIsProcessing(false);
        setIsTranslating(false);
        setIsCameraActive(true);
      } catch (error) {
        // If reset fails, force navigation back
        router.back();
      }
    }
  };

  const handleSelectFromGallery = async () => {
    try {
      // Request media library permissions first
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Please grant permission to access your photo library.');
        return;
      }
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0] && result.assets[0].uri) {
        setCapturedImage(result.assets[0].uri);
        setIsCameraActive(false);
        
        // Start OCR processing with error handling
        try {
          await detectTextFromImage(result.assets[0].uri);
        } catch (ocrError) {
          // If OCR fails, still show the selected image but show error
          const errorMessage = ocrError instanceof Error ? ocrError.message : 'OCR processing failed';
          Alert.alert('OCR Error', errorMessage);
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      Alert.alert('Gallery Error', `Failed to select image from gallery: ${errorMessage}`);
    }
  };

  const handleFlipCamera = () => {
    setCameraType(current => current === 'back' ? 'front' : 'back');
  };

  const handleSwapLanguages = () => {
    if (sourceLanguage !== 'auto' && targetLanguage !== 'auto') {
      setSourceLanguage(targetLanguage);
      setTargetLanguage(sourceLanguage);
      // Re-translate if we have text
      if (fullText) {
        handleTranslateText();
      }
    }
  };

  // Calculate bounding box positions for overlay
  const calculateBoundingBoxStyle = (boundingBox: DetectedText['boundingBox']) => {
    try {
      if (!boundingBox || !boundingBox.vertices || !Array.isArray(boundingBox.vertices) || boundingBox.vertices.length < 4) {
        return null;
      }

      const vertices = boundingBox.vertices;
      
      // Validate vertices have x and y properties
      if (!vertices.every(v => typeof v.x === 'number' && typeof v.y === 'number')) {
        return null;
      }
      
      const minX = Math.min(...vertices.map(v => v.x));
      const minY = Math.min(...vertices.map(v => v.y));
      const maxX = Math.max(...vertices.map(v => v.x));
      const maxY = Math.max(...vertices.map(v => v.y));

      // Ensure valid dimensions
      if (minX >= maxX || minY >= maxY || minX < 0 || minY < 0) {
        return null;
      }

      return {
        left: minX,
        top: minY,
        width: maxX - minX,
        height: maxY - minY,
      };
    } catch (error) {
      return null;
    }
  };

  const renderCameraView = () => {
    // Don't render camera if we don't have permission or it's not active
    if (!permission || !permission.granted || !isCameraActive) {
      return (
        <View className="flex-1 items-center justify-center bg-gray-100">
          <Text className="text-gray-500">Camera not available</Text>
        </View>
      );
    }

    try {
      return (
        <View className="flex-1 relative">
          <CameraView
            ref={cameraRef}
            style={{ flex: 1 }}
            facing={cameraType}
            onCameraReady={() => {
              // Camera is ready
            }}
          />
          <View className="absolute inset-0 bg-black/30 items-center justify-center">
            <View className="w-72 h-48 border-2 border-white/50 rounded-xl relative">
              {/* Corner indicators */}
              <View className="absolute top-0 left-0 w-5 h-5 border-l-4 border-t-4 border-indigo-500" />
              <View className="absolute top-0 right-0 w-5 h-5 border-r-4 border-t-4 border-indigo-500" />
              <View className="absolute bottom-0 left-0 w-5 h-5 border-l-4 border-b-4 border-indigo-500" />
              <View className="absolute bottom-0 right-0 w-5 h-5 border-r-4 border-b-4 border-indigo-500" />
            </View>
            <View className="bg-black/50 px-4 py-2 rounded-full mt-4">
              <Text className="text-white text-sm font-inter-medium">
                Position text within the frame
              </Text>
            </View>
          </View>
        </View>
      );
    } catch (error) {
      return (
        <View className="flex-1 items-center justify-center bg-gray-100">
          <Text className="text-gray-500">Camera error occurred</Text>
        </View>
      );
    }
  };

  const renderCapturedImageView = () => {
    if (!capturedImage) {
      return (
        <View className="flex-1 items-center justify-center bg-gray-100">
          <Text className="text-gray-500">No image captured</Text>
        </View>
      );
    }

    try {
      return (
        <View className="flex-1 relative">
          <Image
            source={{ uri: capturedImage }}
            className="flex-1 w-full h-full"
            resizeMode="contain"
            onError={() => {
              // Handle image load error
              setAlertConfig({
                title: 'Image Error',
                text: 'Failed to load captured image',
                type: 'error'
              });
              setShowAlert(true);
            }}
          />
          
          {/* Detected text overlays */}
          {!isProcessing && Array.isArray(detectedText) && detectedText.map((text, index) => {
            if (!text || !text.id) return null;
            
            const style = calculateBoundingBoxStyle(text.boundingBox);
            if (!style) return null;
            
            return (
              <View
                key={text.id || `text-overlay-${index}`}
                className="absolute border-2 border-indigo-500 bg-indigo-500/20 rounded"
                style={style}
              />
            );
          })}

          {/* Processing overlay */}
          {isProcessing && (
            <View className="absolute inset-0 bg-black/70 items-center justify-center">
              <View className="bg-white rounded-2xl p-6 items-center">
                <ActivityIndicator size="large" color="#4f46e5" />
                <Text className="text-lg font-semibold text-gray-900 font-inter-semibold mb-2 mt-4">
                  Processing Image
                </Text>
                <Text className="text-base text-gray-600 font-inter-regular text-center">
                  Detecting text...
                </Text>
              </View>
            </View>
          )}
        </View>
      );
    } catch (error) {
      return (
        <View className="flex-1 items-center justify-center bg-gray-100">
          <Text className="text-gray-500">Error displaying image</Text>
        </View>
      );
    }
  };

  const renderTranslationView = () => (
    <View className="bg-white rounded-t-3xl absolute bottom-0 left-0 right-0 max-h-2/3 shadow-lg border-t border-slate-200">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-6">
          {/* Detected Text Section */}
          <View className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4">
            <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
              <Text className="text-sm font-semibold text-gray-700 font-inter-semibold">
                Detected Text
              </Text>
              <TouchableOpacity
                className="p-2 bg-slate-50 rounded-lg border border-slate-200"
                onPress={() => handleCopyText(fullText)}
              >
                <Copy size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            
            <ScrollView className="px-4 py-3 min-h-[120px] max-h-[200px]" showsVerticalScrollIndicator={false}>
              <Text className="text-base text-slate-800 font-inter-regular leading-6">
                {fullText || 'No text detected'}
              </Text>
            </ScrollView>
          </View>

          {/* Translation Section */}
          {targetLanguage !== 'auto' && (
            <View className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4">
              <View className="flex-row items-center justify-between px-4 pt-4 pb-2">
                <Text className="text-sm font-semibold text-gray-700 font-inter-semibold">
                  Translation in {targetLanguages.find(l => l.code === targetLanguage)?.name || 'English'}
                </Text>
                <View className="flex-row gap-2">
                  {translatedText && (
                    <TouchableOpacity
                      className="p-2 bg-slate-50 rounded-lg border border-slate-200"
                      onPress={() => handleCopyText(translatedText)}
                    >
                      <Copy size={16} color="#6b7280" strokeWidth={2} />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    className={`px-4 py-2 rounded-lg ${
                      isTranslating ? 'bg-gray-400' : 'bg-indigo-600'
                    }`}
                    onPress={() => handleTranslateText()}
                    disabled={isTranslating || !fullText}
                  >
                    {isTranslating ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text className="text-white text-sm font-semibold font-inter-semibold">
                        Translate
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              
              <ScrollView className="px-4 py-3 min-h-[120px] max-h-[200px]" showsVerticalScrollIndicator={false}>
                {translatedText && translatedText.trim() ? (
                  <Text className="text-base text-slate-800 font-inter-regular leading-6">
                    {translatedText}
                  </Text>
                ) : isTranslating ? (
                  <Text className="text-base text-gray-400 font-inter-regular italic text-center">
                    Translating...
                  </Text>
                ) : (
                  <Text className="text-base text-gray-400 font-inter-regular italic text-center">
                    Translation will appear here after you tap Translate
                  </Text>
                )}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );

  const renderLanguageSelector = (
    selectedLanguage: string,
    onLanguageSelect: (code: string) => void,
    showDropdown: boolean,
    setShowDropdown: (show: boolean) => void,
    isSource: boolean = false
  ) => {
    const availableLanguages = isSource ? sourceLanguages : targetLanguages;
    const selectedLang = availableLanguages.find(lang => lang.code === selectedLanguage);

    return (
      <View className="flex-1 relative">
        <TouchableOpacity
          className="flex-row items-center bg-white rounded-xl px-4 py-3 border border-slate-200 shadow-sm"
          onPress={() => setShowDropdown(!showDropdown)}
        >
          {selectedLang?.code === 'auto' ? (
            <Text className="text-lg mr-3">🌐</Text>
          ) : selectedLang?.flag ? (
            <Image
              source={{ uri: selectedLang.flag }}
              style={{ width: 24, height: 24, borderRadius: 12, marginRight: 12 }}
              onError={() => {}}
            />
          ) : (
            <View style={{ width: 24, height: 24, borderRadius: 12, marginRight: 12, backgroundColor: '#e5e7eb' }} />
          )}
          <View className="flex-1">
            <Text className="text-sm font-semibold text-gray-700 font-inter-semibold">
              {selectedLang?.name}
            </Text>
          </View>
          <ChevronDown 
            size={16} 
            color="#6b7280" 
            strokeWidth={2}
            style={{
              transform: [{ rotate: showDropdown ? '180deg' : '0deg' }]
            }}
          />
        </TouchableOpacity>

        {showDropdown && (
          <View className="absolute top-full left-0 right-0 bg-white border border-1 border-slate-50 rounded-xl shadow-sm z-50 max-h-48 mt-1">
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {availableLanguages.map((language) => (
                <TouchableOpacity
                  key={language.code}
                  className={`flex-row items-center px-2 py-3 border-b border-slate-100 ${
                    selectedLanguage === language.code ? 'bg-indigo-50' : ''
                  }`}
                  onPress={() => {
                    onLanguageSelect(language.code);
                    setShowDropdown(false);
                  }}
                >
                  {language.code === 'auto' ? (
                    <Text className="text-lg mr-3">🌐</Text>
                  ) : language.flag ? (
                    <Image
                      source={{ uri: language.flag }}
                      style={{ width: 24, height: 24, borderRadius: 12, marginRight: 12 }}
                      onError={() => {}}
                    />
                  ) : (
                    <View style={{ width: 24, height: 24, borderRadius: 12, marginRight: 12, backgroundColor: '#e5e7eb' }} />
                  )}
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-700 font-inter-medium">
                      {language.name}
                    </Text>
                    <Text className="text-xs text-gray-500 font-inter-regular">
                      {language.nativeName}
                    </Text>
                  </View>
                  {selectedLanguage === language.code && (
                    <View className="w-5 h-5 bg-indigo-600 rounded-full items-center justify-center">
                      <Check size={12} color="white" strokeWidth={2.5} />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <SecondaryHeader
        icon={require('@/assets/features/scan.png')}
        label="OCR Translator"
        onBackPress={() => router.back()}
      />

      {/* Language Selection */}
      <View className="bg-white px-5 py-4 border-b border-slate-200">
        <View className="flex-row items-center justify-between">
          {renderLanguageSelector(
            sourceLanguage,
            setSourceLanguage,
            showSourceLanguages,
            setShowSourceLanguages,
            true
          )}

          <TouchableOpacity
            className="w-11 h-11 bg-white rounded-full items-center justify-center mx-4"
            onPress={handleSwapLanguages}
          >
            <Languages size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>

          {renderLanguageSelector(
            targetLanguage,
            setTargetLanguage,
            showTargetLanguages,
            setShowTargetLanguages
          )}
        </View>
      </View>

      {/* Main Content */}
      <View className="flex-1 bg-slate-100">
        {isCameraActive ? renderCameraView() : renderCapturedImageView()}
        
        {!isCameraActive && !isProcessing && fullText && renderTranslationView()}
      </View>

      {/* Camera Controls */}
      <View className="flex-row items-center justify-around py-5 bg-white border-t border-slate-200">
        <TouchableOpacity 
          className="w-12 h-12 bg-slate-50 rounded-full items-center justify-center border border-slate-200"
          onPress={handleFlipCamera}
          disabled={!isCameraActive}
        >
          <RotateCcw size={24} color={isCameraActive ? "#6b7280" : "#d1d5db"} strokeWidth={2} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="w-16 h-16 bg-indigo-600 rounded-full items-center justify-center shadow-lg shadow-indigo-500/30"
          onPress={handleCapture}
          disabled={isProcessing}
        >
          {isCameraActive ? (
            <CameraIcon size={28} color="white" strokeWidth={2} />
          ) : (
            <RotateCcw size={28} color="white" strokeWidth={2} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="w-12 h-12 bg-slate-50 rounded-full items-center justify-center border border-slate-200"
          onPress={handleSelectFromGallery}
          disabled={!isCameraActive || isProcessing}
        >
          <ImageIcon size={24} color={isCameraActive && !isProcessing ? "#6b7280" : "#d1d5db"} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </SafeAreaView>
  );
}