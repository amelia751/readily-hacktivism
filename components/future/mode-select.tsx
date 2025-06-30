import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronRight, MessageCircle, Mic, Sparkles, Users, Zap } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface ModeOption {
  id: 'chat' | 'speak';
  title: string;
  subtitle: string;
  description: string;
  benefits: string[];
  icon: any;
  gradient: string[];
  route: string;
}

const modeOptions: ModeOption[] = [
  {
    id: 'chat',
    title: 'Chat Mode',
    subtitle: 'Text-based conversations',
    description: 'Practice through written conversations with AI characters in realistic scenarios.',
    benefits: [
      'Perfect for beginners and shy learners',
      'Take your time to think and respond',
      'See translations and corrections instantly',
      'Build vocabulary and grammar confidence'
    ],
    icon: MessageCircle,
    gradient: ['#667eea', '#764ba2'],
    route: '/roleplay'
  },
  {
    id: 'speak',
    title: 'Speak Mode',
    subtitle: 'Voice conversations',
    description: 'Have real-time voice conversations with AI tutors to improve pronunciation and fluency.',
    benefits: [
      'Develop natural speaking rhythm',
      'Improve pronunciation and accent',
      'Build confidence in real conversations',
      'Get instant feedback on your speech'
    ],
    icon: Mic,
    gradient: ['#f093fb', '#f5576c'],
    route: '/ai-call'
  }
];

export default function ModeSelectScreen() {
  const [selectedMode, setSelectedMode] = useState<'chat' | 'speak' | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnims = useRef(modeOptions.map(() => new Animated.Value(1))).current;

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

  const handleModeSelect = (mode: 'chat' | 'speak', index: number) => {
    setSelectedMode(mode);
    
    // Animate the selected card
    Animated.sequence([
      Animated.timing(scaleAnims[index], {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnims[index], {
        toValue: 1.02,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleContinue = () => {
    if (!selectedMode) return;
    
    const selectedOption = modeOptions.find(option => option.id === selectedMode);
    if (selectedOption) {
      router.push(selectedOption.route as any);
    }
  };

  const renderModeCard = (option: ModeOption, index: number) => {
    const IconComponent = option.icon;
    const isSelected = selectedMode === option.id;

    return (
      <Animated.View
        key={option.id}
        style={[
          styles.modeCard,
          {
            transform: [{ scale: scaleAnims[index] }],
            opacity: fadeAnim,
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.cardTouchable,
            isSelected && styles.selectedCard
          ]}
          onPress={() => handleModeSelect(option.id, index)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={option.gradient as [string, string]}
            style={styles.cardGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Header */}
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <IconComponent size={32} color="white" strokeWidth={2} />
              </View>
              
              {isSelected && (
                <View style={styles.selectedBadge}>
                  <Sparkles size={16} color="#fbbf24" strokeWidth={2} />
                </View>
              )}
            </View>

            {/* Content */}
            <View style={styles.cardContent}>
              <Text style={styles.modeTitle}>{option.title}</Text>
              <Text style={styles.modeSubtitle}>{option.subtitle}</Text>
              <Text style={styles.modeDescription}>{option.description}</Text>
            </View>

            {/* Selection Indicator */}
            {isSelected && (
              <View style={styles.selectionIndicator}>
                <View style={styles.selectionDot} />
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Benefits List */}
        <View style={styles.benefitsContainer}>
          <Text style={styles.benefitsTitle}>Why choose {option.title}?</Text>
          {option.benefits.map((benefit, benefitIndex) => (
            <View key={benefitIndex} style={styles.benefitItem}>
              <View style={styles.benefitDot} />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Users size={24} color="#4f46e5" strokeWidth={2} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Choose Your Learning Style</Text>
            <Text style={styles.headerSubtitle}>Select how you'd like to practice conversations</Text>
          </View>
        </View>
      </Animated.View>

      {/* Mode Options */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        {modeOptions.map(renderModeCard)}
      </Animated.View>

      {/* Continue Button */}
      <Animated.View 
        style={[
          styles.bottomContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.continueButton,
            selectedMode ? styles.continueButtonActive : styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={!selectedMode}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={selectedMode ? ['#4f46e5', '#7c3aed'] : ['#e5e7eb', '#d1d5db']}
            style={styles.continueGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.continueContent}>
              <Zap size={20} color={selectedMode ? "white" : "#9ca3af"} strokeWidth={2} />
              <Text style={[
                styles.continueText,
                { color: selectedMode ? "white" : "#9ca3af" }
              ]}>
                {selectedMode ? `Start ${selectedMode === 'chat' ? 'Chatting' : 'Speaking'}` : 'Select a Mode'}
              </Text>
              <ChevronRight size={20} color={selectedMode ? "white" : "#9ca3af"} strokeWidth={2} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Helper Text */}
        <Text style={styles.helperText}>
          You can always switch between modes later in your practice sessions
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#ede9fe',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  modeCard: {
    marginBottom: 24,
  },
  cardTouchable: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
    marginBottom: 16,
  },
  selectedCard: {
    shadowColor: '#4f46e5',
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 16,
  },
  cardGradient: {
    padding: 24,
    minHeight: 160,
    position: 'relative',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  iconContainer: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  cardContent: {
    flex: 1,
  },
  modeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: 'Inter-Bold',
    marginBottom: 4,
  },
  modeSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Inter-Medium',
    marginBottom: 12,
  },
  modeDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Inter-Regular',
    lineHeight: 24,
  },
  selectionIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 24,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionDot: {
    width: 12,
    height: 12,
    backgroundColor: '#fbbf24',
    borderRadius: 6,
  },
  benefitsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  benefitDot: {
    width: 6,
    height: 6,
    backgroundColor: '#4f46e5',
    borderRadius: 3,
    marginTop: 8,
    marginRight: 12,
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  continueButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  continueButtonActive: {
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  continueButtonDisabled: {
    opacity: 0.6,
  },
  continueGradient: {
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  continueContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  continueText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  helperText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
    lineHeight: 20,
  },
});