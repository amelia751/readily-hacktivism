import Drawer from '@/components/drawer';
import SecondaryHeader from '@/components/secondaryHeader';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

// Pinyin data structures
const TONES = [
  { text: 'mā', label: '1st', tone: 1 },
  { text: 'má', label: '2nd', tone: 2 },
  { text: 'mǎ', label: '3rd', tone: 3 },
  { text: 'mà', label: '4th', tone: 4 },
  { text: 'ma', label: 'neutral', tone: 0 },
];

const INITIALS = [
  'b', 'p', 'm', 'f',
  'd', 't', 'n', 'l',
  'g', 'k', 'h',
  'j', 'q', 'x',
  'z', 'c', 's',
  'zh', 'ch', 'sh', 'r'
];

const FINALS = [
  // Simple finals
  'a', 'o', 'e', 'i', 'u', 'ü',
  // Compound finals with 'i'
  'ai', 'ei', 'ao', 'ou',
  // Compound finals with 'n'
  'an', 'en', 'ang', 'eng', 'ong',
  // Compound finals with 'i' vowels
  'ia', 'ie', 'iao', 'iu',
  'ian', 'in', 'iang', 'ing', 'iong',
  // Compound finals with 'u' vowels
  'ua', 'uo', 'uai', 'ui',
  'uan', 'un', 'uang', 'ueng',
  // Compound finals with 'ü' vowels
  'üe', 'üan', 'ün',
  // Special final
  'er'
];

const Pinyin = () => {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'PINYIN' | 'HANZI'>('PINYIN');
  const [selectedTone, setSelectedTone] = useState<number | null>(null);
  const [selectedInitial, setSelectedInitial] = useState<string | null>(null);
  const [selectedFinal, setSelectedFinal] = useState<string | null>(null);
  const router = useRouter();

  const handlePlayAudio = (sound: string) => {
    // TODO: Implement audio playback
    console.log('Playing audio for:', sound);
  };

  const renderTabButtons = () => (
    <View className="flex-row bg-white px-5 py-3 border-b border-gray-200">
      {['PINYIN', 'HANZI'].map((tab) => (
        <TouchableOpacity
          key={tab}
          onPress={() => setActiveTab(tab as 'PINYIN' | 'HANZI')}
          className={`flex-1 py-3 items-center ${
            activeTab === tab ? 'border-b-2 border-indigo-600' : ''
          }`}
        >
          <Text
            className={`text-lg font-semibold ${
              activeTab === tab ? 'text-indigo-600' : 'text-gray-500'
            }`}
          >
            {tab}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderLearnPinyinButton = () => (
    <View className="px-5 mt-6 mb-8">
      <TouchableOpacity
        className="bg-indigo-600 rounded-2xl py-4 px-6 items-center"
        onPress={() => {
          // TODO: Navigate to learn pinyin lesson
          console.log('Learn Pinyin pressed');
        }}
      >
        <Text className="text-white text-lg font-bold">LEARN PINYIN</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTonesSection = () => (
    <View className="px-5 mb-8">
      <Text className="text-2xl font-bold text-[#393B3C] mb-2">Tones</Text>
      <Text className="text-gray-600 text-base mb-6">Each syllable has one of five tones</Text>
      <View className="flex-row flex-wrap justify-between">
        {TONES.map((tone, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              setSelectedTone(tone.tone);
              handlePlayAudio(tone.text);
            }}
            className={`items-center justify-center mb-4 ${
              selectedTone === tone.tone ? 'bg-indigo-100' : 'bg-gray-100'
            }`}
            style={{
              width: (width - 60) / 5,
              height: 80,
              borderRadius: 12,
              borderWidth: selectedTone === tone.tone ? 2 : 1,
              borderColor: selectedTone === tone.tone ? '#4f46e5' : '#e5e7eb',
            }}
          >
            <Text className="text-2xl font-bold text-[#393B3C] mb-1">{tone.text}</Text>
            <Text className="text-sm text-gray-600">{tone.label}</Text>
            <View className="bg-gray-300 h-1 w-8 mt-2 rounded-full" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderInitialsSection = () => (
    <View className="px-5 mb-8">
      <Text className="text-2xl font-bold text-[#393B3C] mb-2">Initials</Text>
      <Text className="text-gray-600 text-base mb-6">Sounds that go at the beginning of a syllable</Text>
      <View className="flex-row flex-wrap justify-between">
        {INITIALS.map((initial, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              setSelectedInitial(initial);
              handlePlayAudio(initial);
            }}
            className={`items-center justify-center mb-4 ${
              selectedInitial === initial ? 'bg-indigo-100' : 'bg-gray-100'
            }`}
            style={{
              width: (width - 70) / 4,
              height: 70,
              borderRadius: 12,
              borderWidth: selectedInitial === initial ? 2 : 1,
              borderColor: selectedInitial === initial ? '#4f46e5' : '#e5e7eb',
            }}
          >
            <Text className="text-xl font-bold text-[#393B3C] mb-2">{initial}</Text>
            <View className="bg-gray-300 h-1 w-6 rounded-full" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderFinalsSection = () => (
    <View className="px-5 mb-8">
      <Text className="text-2xl font-bold text-[#393B3C] mb-2">Finals</Text>
      <Text className="text-gray-600 text-base mb-6">Sounds that go at the end of a syllable</Text>
      <View className="flex-row flex-wrap justify-between">
        {FINALS.map((final, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              setSelectedFinal(final);
              handlePlayAudio(final);
            }}
            className={`items-center justify-center mb-4 ${
              selectedFinal === final ? 'bg-indigo-100' : 'bg-gray-100'
            }`}
            style={{
              width: final.length > 3 ? (width - 70) / 3 : (width - 80) / 4,
              height: 70,
              borderRadius: 12,
              borderWidth: selectedFinal === final ? 2 : 1,
              borderColor: selectedFinal === final ? '#4f46e5' : '#e5e7eb',
            }}
          >
            <Text className="text-xl font-bold text-[#393B3C] mb-2">{final}</Text>
            <View className="bg-gray-300 h-1 w-6 rounded-full" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderIntroSection = () => (
    <View className="px-5 py-6">
      <Text className="text-3xl font-bold text-[#393B3C] mb-3">Let's learn Pinyin!</Text>
      <Text className="text-gray-600 text-lg">Get to know the sound system for Chinese</Text>
    </View>
  );

  const renderHanziContent = () => (
    <View className="flex-1 justify-center items-center px-5">
      <Text className="text-2xl font-bold text-[#393B3C] mb-4">Hanzi Section</Text>
      <Text className="text-gray-600 text-center text-lg">
        Chinese character learning content will be available here.
      </Text>
      <View className="bg-indigo-50 rounded-2xl p-6 mt-8 w-full">
        <Text className="text-indigo-800 text-center font-semibold">
          Practice writing Chinese characters and learn their meanings!
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/learn-pinyin.png')}
        label="Pinyin"
        onBackPress={() => router.back()}
        onMenuPress={() => setDrawerVisible(true)}
      />
      
      {renderTabButtons()}
      
      {activeTab === 'PINYIN' ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: Platform.OS === 'android' ? 32 : 16 }}
          showsVerticalScrollIndicator={false}
        >
          {renderIntroSection()}
          {renderLearnPinyinButton()}
          {renderTonesSection()}
          {renderInitialsSection()}
          {renderFinalsSection()}
        </ScrollView>
      ) : (
        renderHanziContent()
      )}
      
      <Drawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onNavigate={() => setDrawerVisible(false)}
        username="@impossibleSunrise"
      />
    </View>
  );
};

export default Pinyin; 