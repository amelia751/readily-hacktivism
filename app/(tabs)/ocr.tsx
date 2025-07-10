import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { BookOpen, Camera as CameraIcon, Check, ChevronDown, Image as ImageIcon, Languages, RotateCcw, Scan, Sparkles, Star, Volume2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SecondaryHeader from '../../components/secondaryHeader';

interface DetectedText {
  id: string;
  text: string;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

interface TranslatedWord {
  original: string;
  translated: string;
  definition?: string;
  partOfSpeech?: string;
  pronunciation?: string;
  isSaved?: boolean;
}

interface SavedWord {
  id: string;
  original: string;
  translated: string;
  definition: string;
  partOfSpeech: string;
  pronunciation: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: string;
}

interface Language {
  code: string;
  name: string;
  flag: string;
  nativeName: string;
}

const languages: Language[] = [
  { code: 'auto', name: 'Auto-detect', flag: '🌐', nativeName: 'Auto-detect' },
  { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸', nativeName: 'Español' },
  { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'de', name: 'German', flag: '🇩🇪', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', flag: '🇮🇹', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹', nativeName: 'Português' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺', nativeName: 'Русский' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳', nativeName: '中文' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦', nativeName: 'العربية' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', nativeName: 'हिन्दी' },
];

// Sample detected text for demo purposes
const mockDetectedText: DetectedText[] = [
  {
    id: '1',
    text: 'Bienvenidos',
    boundingBox: { x: 50, y: 100, width: 150, height: 40 }
  },
  {
    id: '2',
    text: 'a',
    boundingBox: { x: 210, y: 100, width: 20, height: 40 }
  },
  {
    id: '3',
    text: 'Madrid',
    boundingBox: { x: 240, y: 100, width: 120, height: 40 }
  },
  {
    id: '4',
    text: 'La',
    boundingBox: { x: 50, y: 150, width: 40, height: 40 }
  },
  {
    id: '5',
    text: 'capital',
    boundingBox: { x: 100, y: 150, width: 100, height: 40 }
  },
  {
    id: '6',
    text: 'de',
    boundingBox: { x: 210, y: 150, width: 40, height: 40 }
  },
  {
    id: '7',
    text: 'España',
    boundingBox: { x: 260, y: 150, width: 100, height: 40 }
  }
];

// Sample translations for demo purposes
const mockTranslations: { [key: string]: TranslatedWord } = {
  'Bienvenidos': { 
    original: 'Bienvenidos', 
    translated: 'Welcome',
    definition: 'A greeting used to welcome someone to a place',
    partOfSpeech: 'noun',
    pronunciation: '/bjembeˈniðos/'
  },
  'a': { 
    original: 'a', 
    translated: 'to',
    definition: 'Preposition indicating direction or destination',
    partOfSpeech: 'preposition',
    pronunciation: '/a/'
  },
  'Madrid': { 
    original: 'Madrid', 
    translated: 'Madrid',
    definition: 'The capital city of Spain',
    partOfSpeech: 'proper noun',
    pronunciation: '/maˈðɾið/'
  },
  'La': { 
    original: 'La', 
    translated: 'The',
    definition: 'Definite article (feminine singular)',
    partOfSpeech: 'article',
    pronunciation: '/la/'
  },
  'capital': { 
    original: 'capital', 
    translated: 'capital',
    definition: 'The city or town that functions as the seat of government',
    partOfSpeech: 'noun',
    pronunciation: '/kapiˈtal/'
  },
  'de': { 
    original: 'de', 
    translated: 'of',
    definition: 'Preposition indicating possession or origin',
    partOfSpeech: 'preposition',
    pronunciation: '/de/'
  },
  'España': { 
    original: 'España', 
    translated: 'Spain',
    definition: 'A country in southwestern Europe',
    partOfSpeech: 'proper noun',
    pronunciation: '/esˈpaɲa/'
  }
};

export default function OCRScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [detectedText, setDetectedText] = useState<DetectedText[]>([]);
  const [translatedText, setTranslatedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedWord, setSelectedWord] = useState<TranslatedWord | null>(null);
  const [savedWords, setSavedWords] = useState<SavedWord[]>([]);
  const [showSavedWords, setShowSavedWords] = useState(false);
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [showSourceLanguages, setShowSourceLanguages] = useState(false);
  const [showTargetLanguages, setShowTargetLanguages] = useState(false);

  // @ts-ignore: Camera type may not be defined in this context
  const cameraRef = useRef<any>(null);

  useEffect(() => {
    // For demo purposes, set detected text after a delay when camera is not active
    if (!isCameraActive && capturedImage) {
      setIsProcessing(true);
      
      // Simulate OCR processing
      setTimeout(() => {
        setDetectedText(mockDetectedText);
        setTranslatedText('Welcome to Madrid\nThe capital of Spain');
        setIsProcessing(false);
      }, 2000);
    }
  }, [isCameraActive, capturedImage]);

  if (!permission) {
    // Camera permissions are still loading
    return (
      <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-base text-gray-500 font-inter-regular">Loading camera permissions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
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
      if (cameraRef.current) {
        try {
          const photo = await cameraRef.current.takePictureAsync({
            quality: 0.8,
            base64: false,
          });
          setCapturedImage(photo.uri);
          setIsCameraActive(false);
        } catch (error) {
          console.error('Error taking picture:', error);
          Alert.alert('Error', 'Failed to capture image');
        }
      }
    } else {
      // Reset to camera view
      setCapturedImage(null);
      setDetectedText([]);
      setTranslatedText('');
      setIsCameraActive(true);
    }
  };

  const handleFlipCamera = () => {
    setCameraType(current => current === 'back' ? 'front' : 'back');
  };

  const handleWordPress = (word: string) => {
    const translation = mockTranslations[word];
    if (translation) {
      setSelectedWord(translation);
    }
  };

  const handleSaveWord = () => {
    if (selectedWord) {
      const newSavedWord: SavedWord = {
        id: Date.now().toString(),
        original: selectedWord.original,
        translated: selectedWord.translated,
        definition: selectedWord.definition || '',
        partOfSpeech: selectedWord.partOfSpeech || '',
        pronunciation: selectedWord.pronunciation || '',
        sourceLanguage,
        targetLanguage,
        timestamp: new Date().toISOString(),
      };
      setSavedWords(prev => [...prev, newSavedWord]);
      setSelectedWord(prev => prev ? { ...prev, isSaved: true } : null);
    }
  };

  const handlePlayPronunciation = (word: string) => {
    // Implement text-to-speech functionality
    console.log('Playing pronunciation for:', word);
  };

  const renderCameraView = () => (
    <View className="flex-1 relative">
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={cameraType}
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

  const renderCapturedImageView = () => (
    <View className="flex-1 relative">
      <Image
        source={{ uri: capturedImage! }}
        className="flex-1 w-full h-full"
        resizeMode="cover"
      />
      
      {/* Detected text overlays */}
      {detectedText.map((text) => (
        <View
          key={text.id}
          className="absolute border-2 border-indigo-500 bg-indigo-500/20 rounded justify-center items-center"
          style={{
            left: text.boundingBox.x,
            top: text.boundingBox.y,
            width: text.boundingBox.width,
            height: text.boundingBox.height,
          }}
        >
          <Text className="text-transparent">{text.text}</Text>
        </View>
      ))}

      {/* Processing overlay */}
      {isProcessing && (
        <View className="absolute inset-0 bg-black/70 items-center justify-center">
          <View className="bg-white rounded-2xl p-6 items-center">
            <View className="w-12 h-12 bg-indigo-100 rounded-full items-center justify-center mb-4">
              <Scan size={24} color="#4f46e5" strokeWidth={2} />
            </View>
            <Text className="text-lg font-semibold text-gray-900 font-inter-semibold mb-2">
              Processing Image
            </Text>
            <Text className="text-base text-gray-600 font-inter-regular text-center">
              Detecting and translating text...
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderTranslationView = () => (
    <View className="bg-white rounded-t-3xl absolute bottom-0 left-0 right-0 max-h-1/2 shadow-lg border-t border-slate-200">
      <View className="p-6">
        <Text className="text-lg font-bold text-gray-900 font-inter-bold mb-4">
          Translation
        </Text>
        <Text className="text-base text-gray-800 font-inter-regular leading-6 mb-6">
          {translatedText}
        </Text>
        
        <View className="mb-4">
          <Text className="text-sm font-semibold text-gray-700 font-inter-semibold mb-3">
            Word by Word
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-grow-0">
            {detectedText.map((text) => (
              <TouchableOpacity
                key={text.id}
                className="bg-slate-50 rounded-xl p-3 mr-3 min-w-24 items-center border border-slate-200"
                onPress={() => handleWordPress(text.text)}
              >
                <Text className="text-base font-semibold text-gray-900 font-inter-semibold mb-1">
                  {text.text}
                </Text>
                <Text className="text-sm text-gray-600 font-inter-regular">
                  {mockTranslations[text.text]?.translated || '...'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );

  const renderWordDetailModal = () => (
    <Modal
      visible={!!selectedWord}
      transparent
      animationType="fade"
      onRequestClose={() => setSelectedWord(null)}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-5">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                <Sparkles size={20} color="#4f46e5" strokeWidth={2} />
              </View>
              <Text className="text-xl font-bold text-gray-900 font-inter-bold">
                {selectedWord?.original}
              </Text>
            </View>
            <TouchableOpacity
              className="w-8 h-8 bg-slate-100 rounded-full items-center justify-center"
              onPress={() => setSelectedWord(null)}
            >
              <X size={16} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View className="mb-6">
            <View className="flex-row items-center mb-4">
              <Text className="text-sm font-semibold text-gray-700 font-inter-semibold w-20">
                Translation
              </Text>
              <Text className="text-base text-gray-900 font-inter-regular flex-1">
                {selectedWord?.translated}
              </Text>
            </View>

            {selectedWord?.partOfSpeech && (
              <View className="bg-slate-50 px-3 py-2 rounded-lg self-start mb-4">
                <Text className="text-sm text-gray-600 font-inter-regular italic">
                  {selectedWord.partOfSpeech}
                </Text>
              </View>
            )}

            {selectedWord?.pronunciation && (
              <TouchableOpacity
                className="flex-row items-center bg-slate-50 px-3 py-2 rounded-lg self-start mb-4 gap-2"
                onPress={() => handlePlayPronunciation(selectedWord.original)}
              >
                <Volume2 size={16} color="#6b7280" strokeWidth={2} />
                <Text className="text-sm text-gray-600 font-inter-regular">
                  {selectedWord.pronunciation}
                </Text>
              </TouchableOpacity>
            )}

            {selectedWord?.definition && (
              <View className="mt-4">
                <Text className="text-sm font-semibold text-gray-700 font-inter-semibold mb-2">
                  Definition
                </Text>
                <Text className="text-base text-gray-900 font-inter-regular leading-6">
                  {selectedWord.definition}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            className={`flex-row items-center justify-center gap-2 py-3 px-6 rounded-xl border ${
              selectedWord?.isSaved
                ? 'bg-indigo-600 border-indigo-600'
                : 'bg-white border-indigo-600'
            }`}
            onPress={handleSaveWord}
          >
            {selectedWord?.isSaved ? (
              <Star size={20} color="white" fill="white" strokeWidth={2} />
            ) : (
              <Star size={20} color="#4f46e5" strokeWidth={2} />
            )}
            <Text
              className={`text-base font-semibold font-inter-semibold ${
                selectedWord?.isSaved ? 'text-white' : 'text-indigo-600'
              }`}
            >
              {selectedWord?.isSaved ? 'Saved' : 'Save Word'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderSavedWordsModal = () => (
    <Modal
      visible={showSavedWords}
      transparent
      animationType="slide"
      onRequestClose={() => setShowSavedWords(false)}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl p-6 max-h-4/5">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-3">
              <View className="w-10 h-10 bg-indigo-100 rounded-full items-center justify-center">
                <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
              </View>
              <Text className="text-xl font-bold text-gray-900 font-inter-bold">
                Saved Words
              </Text>
            </View>
            <TouchableOpacity
              className="w-8 h-8 bg-slate-100 rounded-full items-center justify-center"
              onPress={() => setShowSavedWords(false)}
            >
              <X size={16} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {savedWords.length > 0 ? (
              savedWords.map((word) => (
                <View key={word.id} className="bg-slate-50 rounded-2xl p-4 mb-3 border border-slate-200">
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-lg font-bold text-gray-900 font-inter-bold">
                        {word.original}
                      </Text>
                      <View className="bg-indigo-100 px-2 py-1 rounded-lg">
                        <Text className="text-xs text-indigo-700 font-inter-medium">
                          {word.sourceLanguage} → {word.targetLanguage}
                        </Text>
                      </View>
                    </View>
                  </View>
                  
                  <Text className="text-base text-gray-700 font-inter-regular mb-3">
                    {word.translated}
                  </Text>
                  
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="bg-slate-200 px-2 py-1 rounded-lg">
                      <Text className="text-xs text-gray-600 font-inter-regular italic">
                        {word.partOfSpeech}
                      </Text>
                    </View>
                    <Text className="text-xs text-gray-500 font-inter-regular">
                      {new Date(word.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                  
                  <Text className="text-sm text-gray-600 font-inter-regular leading-5">
                    {word.definition}
                  </Text>
                </View>
              ))
            ) : (
              <View className="items-center justify-center py-12">
                <View className="w-16 h-16 bg-slate-100 rounded-full items-center justify-center mb-4">
                  <BookOpen size={32} color="#9ca3af" strokeWidth={2} />
                </View>
                <Text className="text-lg font-semibold text-gray-900 font-inter-semibold mb-2">
                  No Saved Words Yet
                </Text>
                <Text className="text-base text-gray-600 font-inter-regular text-center">
                  Words you save while scanning will appear here
                </Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderLanguageSelector = (
    selectedLanguage: string,
    onLanguageSelect: (code: string) => void,
    showDropdown: boolean,
    setShowDropdown: (show: boolean) => void,
    isSource: boolean = false
  ) => {
    const selectedLang = languages.find(lang => lang.code === selectedLanguage);
    const availableLanguages = isSource ? languages : languages.filter(lang => lang.code !== 'auto');

    return (
      <View className="flex-1 relative">
        <TouchableOpacity
          className="flex-row items-center bg-slate-50 rounded-xl px-3 py-3 border border-slate-200"
          onPress={() => setShowDropdown(!showDropdown)}
        >
          <Text className="text-lg mr-2">{selectedLang?.flag}</Text>
          <Text className="flex-1 text-sm font-medium text-gray-700 font-inter-medium">
            {selectedLang?.name}
          </Text>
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
          <View className="absolute top-full left-0 right-0 bg-white rounded-xl border border-slate-200 shadow-lg z-50 max-h-48 mt-1">
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {availableLanguages.map((language) => (
                <TouchableOpacity
                  key={language.code}
                  className={`flex-row items-center px-4 py-3 border-b border-slate-100 ${
                    selectedLanguage === language.code ? 'bg-indigo-50' : ''
                  }`}
                  onPress={() => {
                    onLanguageSelect(language.code);
                    setShowDropdown(false);
                  }}
                >
                  <Text className="text-lg mr-3">{language.flag}</Text>
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-gray-700 font-inter-medium">
                      {language.name}
                    </Text>
                    <Text className="text-xs text-gray-500 font-inter-regular">
                      {language.nativeName}
                    </Text>
                  </View>
                  {selectedLanguage === language.code && (
                    <Check size={16} color="#4f46e5" strokeWidth={2} />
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
    <SafeAreaView className="flex-1 bg-slate-50" edges={['bottom']}>
      <SecondaryHeader
        icon={require('../../assets/features/scan.png')}
        label="OCR Translator"
        onBackPress={() => {}}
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

          <TouchableOpacity className="w-10 h-10 bg-slate-50 rounded-full items-center justify-center mx-3 border border-slate-200">
            <Languages size={20} color="#4f46e5" strokeWidth={2} />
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
        
        {!isCameraActive && !isProcessing && translatedText && renderTranslationView()}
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
        >
          {isCameraActive ? (
            <CameraIcon size={28} color="white" strokeWidth={2} />
          ) : (
            <RotateCcw size={28} color="white" strokeWidth={2} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="w-12 h-12 bg-slate-50 rounded-full items-center justify-center border border-slate-200"
          onPress={() => Alert.alert('Gallery', 'Select image from gallery')}
          disabled={!isCameraActive}
        >
          <ImageIcon size={24} color={isCameraActive ? "#6b7280" : "#d1d5db"} strokeWidth={2} />
        </TouchableOpacity>
      </View>

      {/* Word Detail Modal */}
      {renderWordDetailModal()}

      {/* Saved Words Modal */}
      {renderSavedWordsModal()}
    </SafeAreaView>
  );
}