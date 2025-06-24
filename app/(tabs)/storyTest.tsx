import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, ChevronLeft, ChevronRight, Pause, Play, Settings, SkipBack, SkipForward, Volume2, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface Story {
  id: string;
  title: string;
  description: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  image: string;
  duration: string;
  category: string;
  isCompleted: boolean;
  progress: number;
}

interface StoryContent {
  id: string;
  title: string;
  description: string;
  level: string;
  image: string;
  pages: StoryPage[];
  audioUrl?: string;
  totalDuration: string;
}

interface StoryPage {
  id: string;
  text: string;
  translation?: string;
  audioTimestamp?: string;
}

interface HighlightSettings {
  newWords: boolean;
  learningWords: boolean;
  newWordColor: string;
  learningWordColor: string;
}

interface WordHighlight {
  word: string;
  type: 'new' | 'learning';
}

const mockStories: Story[] = [
  {
    id: '1',
    title: '志在金融',
    description: '陈浩正在为一家著名的金融公司的高风险工作面试做准备，希望能获得一个入门级的分析师职位。',
    level: 'B1',
    image: 'https://images.pexels.com/photos/5439381/pexels-photo-5439381.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
    duration: '01:16',
    category: 'Business',
    isCompleted: false,
    progress: 0
  },
  {
    id: '2',
    title: '咖啡店的邂逅',
    description: '在一个繁忙的咖啡店里，两个陌生人因为一杯意外洒落的咖啡而相遇。',
    level: 'A2',
    image: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
    duration: '02:30',
    category: 'Romance',
    isCompleted: true,
    progress: 100
  },
  {
    id: '3',
    title: '医院的一天',
    description: '跟随年轻医生李明度过他在医院忙碌而充满挑战的一天。',
    level: 'B2',
    image: 'https://images.pexels.com/photos/4173251/pexels-photo-4173251.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
    duration: '03:45',
    category: 'Medical',
    isCompleted: false,
    progress: 35
  },
  {
    id: '4',
    title: '旅行的意义',
    description: '一个背包客在欧洲的冒险旅程，发现了旅行的真正意义。',
    level: 'B1',
    image: 'https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
    duration: '04:20',
    category: 'Travel',
    isCompleted: false,
    progress: 0
  }
];

const storyContent: StoryContent = {
  id: '1',
  title: '志在金融',
  description: '陈浩正在为一家著名的金融公司的高风险工作面试做准备，希望能获得一个入门级的分析师职位。他决心展示自己的技能和对这个行业的热情。',
  level: 'B1',
  image: 'https://images.pexels.com/photos/5439381/pexels-photo-5439381.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&fit=crop',
  totalDuration: '01:16',
  pages: [
    {
      id: '1',
      text: '清晨的阳光透过窗户，洒在陈浩的简历上。他深吸一口气，整理了一下领带，镜子里的自己看起来有些紧张，但更多的是兴奋。',
      translation: 'The morning sunlight streamed through the window, falling on Chen Hao\'s resume. He took a deep breath, adjusted his tie, and the person in the mirror looked a little nervous, but more so excited.',
      audioTimestamp: '00:00'
    },
    {
      id: '2',
      text: '今天是他人生中的一个重要时刻—一家顶级金融公司分析师职位的面试。',
      translation: 'Today was a crucial moment in his life - an interview for an analyst position at a top financial firm.',
      audioTimestamp: '00:15'
    },
    {
      id: '3',
      text: '他提前到达了面试地点，那是一栋高耸入云的玻璃大厦。前台小姐微笑着指引他进入等候区，那里已经有几位同样西装革履的面试者。',
      translation: 'He arrived at the interview location early, a towering glass skyscraper. The receptionist smiled and directed him to the waiting area, where several other well-dressed interviewees were already present.',
      audioTimestamp: '00:30'
    },
    {
      id: '4',
      text: '空气中弥漫着一股微妙的紧张感，以及淡淡的咖啡香。',
      translation: 'A subtle tension, along with the faint scent of coffee, filled the air.',
      audioTimestamp: '00:45'
    },
    {
      id: '5',
      text: '陈浩拿起公司宣传册，快速浏览着。他知道这家公司在行业内的声誉，也了解这份工作的挑战性。他想起了自己无数个夜晚的挑灯夜读，为了掌握金融知识，为了完成那些复杂的案例分析。',
      translation: 'Chen Hao picked up a company brochure and quickly flipped through it. He knew the company\'s reputation in the industry and understood the challenging nature of the job. He thought of his countless nights of studying by lamplight, mastering financial knowledge, and completing complex case analyses.',
      audioTimestamp: '01:00'
    }
  ]
};

// Mock highlighted words - in a real app, this would come from user's learning data
const highlightedWords: WordHighlight[] = [
  { word: '阳光', type: 'new' },
  { word: '透过', type: 'new' },
  { word: '窗户', type: 'learning' },
  { word: '简历', type: 'learning' },
  { word: '深吸', type: 'new' },
  { word: '领带', type: 'learning' },
  { word: '镜子', type: 'new' },
  { word: '紧张', type: 'learning' },
  { word: '兴奋', type: 'new' },
  { word: '重要', type: 'learning' },
  { word: '时刻', type: 'new' },
  { word: '顶级', type: 'learning' },
  { word: '金融', type: 'learning' },
  { word: '公司', type: 'new' },
  { word: '分析师', type: 'learning' },
  { word: '职位', type: 'new' },
  { word: '面试', type: 'learning' },
  { word: '提前', type: 'new' },
  { word: '到达', type: 'learning' },
  { word: '地点', type: 'new' },
  { word: '高耸', type: 'learning' },
  { word: '玻璃', type: 'new' },
  { word: '大厦', type: 'learning' },
  { word: '前台', type: 'new' },
  { word: '微笑', type: 'learning' },
  { word: '指引', type: 'new' },
  { word: '等候区', type: 'learning' },
  { word: '西装革履', type: 'new' },
  { word: '面试者', type: 'learning' },
  { word: '空气', type: 'new' },
  { word: '弥漫', type: 'learning' },
  { word: '微妙', type: 'new' },
  { word: '咖啡', type: 'learning' },
  { word: '宣传册', type: 'new' },
  { word: '浏览', type: 'learning' },
  { word: '声誉', type: 'new' },
  { word: '行业', type: 'learning' },
  { word: '挑战性', type: 'new' },
  { word: '无数', type: 'learning' },
  { word: '挑灯夜读', type: 'new' },
  { word: '掌握', type: 'learning' },
  { word: '知识', type: 'new' },
  { word: '复杂', type: 'learning' },
  { word: '案例', type: 'new' },
  { word: '分析', type: 'learning' }
];

export default function StoriesScreen() {
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [showStoryModal, setShowStoryModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showAudioPlayer, setShowAudioPlayer] = useState(false);
  const [currentTime, setCurrentTime] = useState('00:38');
  const [totalTime] = useState('01:16');
  const [progress, setProgress] = useState(50); // 50% progress
  const [highlightSettings, setHighlightSettings] = useState<HighlightSettings>({
    newWords: true,
    learningWords: true,
    newWordColor: '#3b82f6', // Blue
    learningWordColor: '#f59e0b', // Yellow
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const audioPlayerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  useEffect(() => {
    Animated.timing(audioPlayerAnim, {
      toValue: showAudioPlayer ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showAudioPlayer]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'A1': return '#10b981';
      case 'A2': return '#06b6d4';
      case 'B1': return '#3b82f6';
      case 'B2': return '#8b5cf6';
      case 'C1': return '#f59e0b';
      case 'C2': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const handleStoryPress = (story: Story) => {
    setSelectedStory(story);
    setShowStoryModal(true);
    setCurrentPage(0);
    setIsPlaying(false);
    setShowAudioPlayer(false); // Reset audio player state
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleAudioButtonPress = () => {
    setShowAudioPlayer(!showAudioPlayer);
    if (!showAudioPlayer) {
      setIsPlaying(false); // Reset playing state when opening audio player
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < storyContent.pages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleCloseStory = () => {
    setShowStoryModal(false);
    setSelectedStory(null);
    setIsPlaying(false);
    setShowAudioPlayer(false);
    setCurrentPage(0);
  };

  const handleCloseAudioPlayer = () => {
    setShowAudioPlayer(false);
    setIsPlaying(false);
  };

  const handleSettingsPress = () => {
    setShowSettingsModal(true);
  };

  const getWordHighlight = (word: string): WordHighlight | null => {
    return highlightedWords.find(hw => hw.word === word) || null;
  };

  const renderHighlightedText = (text: string) => {
    // Split text into words while preserving punctuation
    const words = text.split(/(\s+|[，。！？；：""''（）【】《》、])/);
    
    return (
      <Text style={styles.storyText}>
        {words.map((word, index) => {
          const cleanWord = word.trim();
          if (!cleanWord || /^\s+$/.test(word) || /^[，。！？；：""''（）【】《》、]+$/.test(word)) {
            return <Text key={index}>{word}</Text>;
          }

          const highlight = getWordHighlight(cleanWord);
          if (highlight && highlightSettings[highlight.type === 'new' ? 'newWords' : 'learningWords']) {
            const backgroundColor = highlight.type === 'new' 
              ? highlightSettings.newWordColor 
              : highlightSettings.learningWordColor;
            
            return (
              <Text
                key={index}
                style={[
                  styles.highlightedWord,
                  { backgroundColor: backgroundColor + '40' } // Add transparency
                ]}
              >
                {word}
              </Text>
            );
          }

          return <Text key={index}>{word}</Text>;
        })}
      </Text>
    );
  };

  const renderStoryCard = (story: Story) => (
    <TouchableOpacity
      key={story.id}
      style={styles.storyCard}
      onPress={() => handleStoryPress(story)}
      activeOpacity={0.8}
    >
      <View style={styles.storyImageContainer}>
        <Image source={{ uri: story.image }} style={styles.storyImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.storyImageOverlay}
        />
        
        {/* Level Badge */}
        <View style={[styles.levelBadge, { backgroundColor: getLevelColor(story.level) }]}>
          <Text style={styles.levelText}>{story.level}</Text>
        </View>

        {/* Play Button */}
        <View style={styles.playButtonContainer}>
          <TouchableOpacity style={styles.playButton}>
            <Play size={24} color="white" strokeWidth={2} fill="white" />
          </TouchableOpacity>
        </View>

        {/* Duration */}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{story.duration}</Text>
        </View>
      </View>

      <View style={styles.storyContent}>
        <View style={styles.storyHeader}>
          <Text style={styles.storyTitle}>{story.title}</Text>
          <Text style={styles.storyCategory}>{story.category}</Text>
        </View>
        
        <Text style={styles.storyDescription} numberOfLines={2}>
          {story.description}
        </Text>

        {/* Progress Bar */}
        {story.progress > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${story.progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{story.progress}%</Text>
          </View>
        )}

        {story.isCompleted && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedText}>✓ Completed</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSettingsModal = () => (
    <Modal
      visible={showSettingsModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowSettingsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.settingsModal}>
          <View style={styles.settingsHeader}>
            <Text style={styles.settingsTitle}>Reader Settings</Text>
            <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
              <X size={24} color="#111827" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.settingsContent} showsVerticalScrollIndicator={false}>
            {/* Font Settings */}
            <View style={styles.settingSection}>
              <Text style={styles.settingSectionTitle}>Font</Text>
              <TouchableOpacity style={styles.settingItem}>
                <Text style={styles.settingLabel}>Helvetica</Text>
                <ChevronRight size={16} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Size Settings */}
            <View style={styles.settingSection}>
              <Text style={styles.settingSectionTitle}>Size</Text>
              <View style={styles.settingSlider}>
                <TouchableOpacity style={styles.sliderButton}>
                  <Text style={styles.sliderButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.sliderValue}>12pt</Text>
                <TouchableOpacity style={styles.sliderButton}>
                  <Text style={styles.sliderButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Line Spacing */}
            <View style={styles.settingSection}>
              <Text style={styles.settingSectionTitle}>Line Spacing</Text>
              <View style={styles.settingSlider}>
                <TouchableOpacity style={styles.sliderButton}>
                  <Text style={styles.sliderButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.sliderValue}>0.5</Text>
                <TouchableOpacity style={styles.sliderButton}>
                  <Text style={styles.sliderButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Highlight Settings */}
            <View style={styles.settingSection}>
              <Text style={styles.settingSectionTitle}>Highlight Color (New)</Text>
              <View style={styles.colorPicker}>
                <View style={[styles.colorOption, { backgroundColor: '#3b82f6' }, highlightSettings.newWordColor === '#3b82f6' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, newWordColor: '#3b82f6' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#10b981' }, highlightSettings.newWordColor === '#10b981' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, newWordColor: '#10b981' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#8b5cf6' }, highlightSettings.newWordColor === '#8b5cf6' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, newWordColor: '#8b5cf6' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#ef4444' }, highlightSettings.newWordColor === '#ef4444' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, newWordColor: '#ef4444' }))}
                  />
                </View>
              </View>
            </View>

            <View style={styles.settingSection}>
              <Text style={styles.settingSectionTitle}>Highlight Color (Learning)</Text>
              <View style={styles.colorPicker}>
                <View style={[styles.colorOption, { backgroundColor: '#f59e0b' }, highlightSettings.learningWordColor === '#f59e0b' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, learningWordColor: '#f59e0b' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#06b6d4' }, highlightSettings.learningWordColor === '#06b6d4' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, learningWordColor: '#06b6d4' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#84cc16' }, highlightSettings.learningWordColor === '#84cc16' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, learningWordColor: '#84cc16' }))}
                  />
                </View>
                <View style={[styles.colorOption, { backgroundColor: '#f97316' }, highlightSettings.learningWordColor === '#f97316' && styles.selectedColor]}>
                  <TouchableOpacity 
                    style={styles.colorButton}
                    onPress={() => setHighlightSettings(prev => ({ ...prev, learningWordColor: '#f97316' }))}
                  />
                </View>
              </View>
            </View>

            {/* Toggle Settings */}
            <View style={styles.settingSection}>
              <View style={styles.toggleSetting}>
                <Text style={styles.settingLabel}>Highlight New Words</Text>
                <TouchableOpacity 
                  style={[styles.toggleSwitch, highlightSettings.newWords && styles.toggleSwitchActive]}
                  onPress={() => setHighlightSettings(prev => ({ ...prev, newWords: !prev.newWords }))}
                >
                  <View style={[styles.toggleThumb, highlightSettings.newWords && styles.toggleThumbActive]} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.toggleSetting}>
                <Text style={styles.settingLabel}>Highlight Learning Words</Text>
                <TouchableOpacity 
                  style={[styles.toggleSwitch, highlightSettings.learningWords && styles.toggleSwitchActive]}
                  onPress={() => setHighlightSettings(prev => ({ ...prev, learningWords: !prev.learningWords }))}
                >
                  <View style={[styles.toggleThumb, highlightSettings.learningWords && styles.toggleThumbActive]} />
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderStoryModal = () => (
    <Modal
      visible={showStoryModal}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleCloseStory}
    >
      <SafeAreaView style={styles.storyModalContainer}>
        {/* Header */}
        <View style={styles.storyModalHeader}>
          <TouchableOpacity onPress={handleCloseStory} style={styles.closeButton}>
            <ChevronLeft size={24} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
          
          <View style={styles.storyProgress}>
            <View style={styles.storyProgressBar}>
              <Animated.View 
                style={[
                  styles.storyProgressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                      extrapolate: 'clamp',
                    }),
                  }
                ]}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.menuButton}>
            <View style={styles.menuDots}>
              <View style={styles.menuDot} />
              <View style={styles.menuDot} />
              <View style={styles.menuDot} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Story Header Info */}
        <View style={styles.storyInfo}>
          <Image source={{ uri: storyContent.image }} style={styles.storyInfoImage} />
          <View style={styles.storyInfoContent}>
            <View style={styles.storyInfoHeader}>
              <View style={[styles.storyLevelBadge, { backgroundColor: getLevelColor(storyContent.level) }]}>
                <Text style={styles.storyLevelText}>{storyContent.level}</Text>
              </View>
              <Text style={styles.storyInfoTitle}>{storyContent.title}</Text>
            </View>
            <Text style={styles.storyInfoDescription}>{storyContent.description}</Text>
          </View>
        </View>

        {/* Translation Toggle */}
        <View style={styles.translationToggle}>
          <Text style={styles.translationLabel}>Translation</Text>
          <TouchableOpacity 
            style={[styles.toggleSwitch, showTranslation && styles.toggleSwitchActive]}
            onPress={() => setShowTranslation(!showTranslation)}
          >
            <View style={[styles.toggleThumb, showTranslation && styles.toggleThumbActive]} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.audioButton, showAudioPlayer && styles.audioButtonActive]}
            onPress={handleAudioButtonPress}
          >
            <Volume2 size={16} color={showAudioPlayer ? "#4f46e5" : "#6b7280"} strokeWidth={2} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsButton} onPress={handleSettingsPress}>
            <Settings size={16} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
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
            {storyContent.pages.map((page, index) => (
              <View key={page.id} style={styles.storyParagraph}>
                {renderHighlightedText(page.text)}
                {showTranslation && page.translation && (
                  <Text style={styles.storyTranslation}>{page.translation}</Text>
                )}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Navigation */}
        <View style={[styles.storyNavigation, showAudioPlayer && styles.storyNavigationWithAudio]}>
          <TouchableOpacity 
            style={[styles.navButton, currentPage === 0 && styles.navButtonDisabled]}
            onPress={handlePreviousPage}
            disabled={currentPage === 0}
          >
            <ChevronLeft size={20} color={currentPage === 0 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
            <Text style={[styles.navButtonText, currentPage === 0 && styles.navButtonTextDisabled]}>
              Previous
            </Text>
          </TouchableOpacity>

          <Text style={styles.pageIndicator}>
            Page {currentPage + 1} of {storyContent.pages.length}
          </Text>

          <TouchableOpacity 
            style={[styles.navButton, currentPage === storyContent.pages.length - 1 && styles.navButtonDisabled]}
            onPress={handleNextPage}
            disabled={currentPage === storyContent.pages.length - 1}
          >
            <Text style={[styles.navButtonText, currentPage === storyContent.pages.length - 1 && styles.navButtonTextDisabled]}>
              Next
            </Text>
            <ChevronRight size={20} color={currentPage === storyContent.pages.length - 1 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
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
            <Text style={styles.audioTitle}>{storyContent.title}</Text>
            <TouchableOpacity onPress={handleCloseAudioPlayer}>
              <X size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.audioProgress}>
            <View style={styles.audioProgressBar}>
              <View style={[styles.audioProgressFill, { width: '50%' }]} />
              <View style={styles.audioProgressThumb} />
            </View>
          </View>

          <View style={styles.audioTimeContainer}>
            <Text style={styles.audioTime}>{currentTime}</Text>
            <Text style={styles.audioTime}>{totalTime}</Text>
          </View>

          <View style={styles.audioControls}>
            <TouchableOpacity style={styles.audioControlButton}>
              <SkipBack size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.playPauseButton} onPress={handlePlayPause}>
              {isPlaying ? (
                <Pause size={24} color="white" strokeWidth={2} fill="white" />
              ) : (
                <Play size={24} color="white" strokeWidth={2} fill="white" />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.audioControlButton}>
              <SkipForward size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>

      {/* Settings Modal */}
      {renderSettingsModal()}
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Mini Stories</Text>
        </View>
      </View>

      {/* Stories List */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false} style={styles.storiesList}>
          <Text style={styles.sectionTitle}>Featured Stories</Text>
          <Text style={styles.sectionSubtitle}>Immersive stories to improve your language skills</Text>
          
          {mockStories.map(renderStoryCard)}
        </ScrollView>
      </Animated.View>

      {/* Story Modal */}
      {renderStoryModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
  },
  content: {
    flex: 1,
  },
  storiesList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    marginBottom: 20,
  },
  storyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  storyImageContainer: {
    height: 200,
    position: 'relative',
  },
  storyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  storyImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  levelBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  playButtonContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -25 }, { translateY: -25 }],
  },
  playButton: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(79, 70, 229, 0.9)',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  durationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
  storyContent: {
    padding: 16,
  },
  storyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  storyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    fontFamily: 'Inter-Bold',
    flex: 1,
  },
  storyCategory: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  storyDescription: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4f46e5',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Medium',
  },
  completedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#d1fae5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  completedText: {
    fontSize: 12,
    color: '#065f46',
    fontWeight: '500',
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
  closeButton: {
    marginRight: 16,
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
  menuButton: {
    marginLeft: 16,
    padding: 4,
  },
  menuDots: {
    flexDirection: 'row',
    gap: 2,
  },
  menuDot: {
    width: 4,
    height: 4,
    backgroundColor: '#6b7280',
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
  translationToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    gap: 12,
  },
  translationLabel: {
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Inter-Medium',
  },
  toggleSwitch: {
    width: 44,
    height: 24,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    padding: 2,
    justifyContent: 'center',
  },
  toggleSwitchActive: {
    backgroundColor: '#4f46e5',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    transform: [{ translateX: 20 }],
  },
  audioButton: {
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  audioButtonActive: {
    backgroundColor: '#ede9fe',
    borderColor: '#4f46e5',
  },
  settingsButton: {
    padding: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  storyContentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  storyContentWithAudio: {
    marginBottom: 200, // Add space for audio player
  },
  storyTextContainer: {
    paddingVertical: 20,
  },
  storyParagraph: {
    marginBottom: 20,
  },
  storyText: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
    marginBottom: 8,
  },
  highlightedWord: {
    borderRadius: 4,
    paddingHorizontal: 2,
  },
  storyTranslation: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  storyNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    backgroundColor: '#f9fafb',
  },
  storyNavigationWithAudio: {
    marginBottom: 200, // Add space for audio player
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 4,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  navButtonText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  navButtonTextDisabled: {
    color: '#9ca3af',
  },
  pageIndicator: {
    fontSize: 14,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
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
    paddingVertical: 16,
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  settingLabel: {
    fontSize: 14,
    color: '#111827',
    fontFamily: 'Inter-Regular',
  },
  settingSlider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
  },
  sliderButton: {
    width: 32,
    height: 32,
    backgroundColor: '#e5e7eb',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b7280',
    fontFamily: 'Inter-Bold',
  },
  sliderValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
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
});