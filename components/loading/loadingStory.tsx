import LottieView from 'lottie-react-native';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

// Random loading animations to make it less boring
const getRandomLoadingAnimation = () => {
  const animations = [
    require('@/assets/lottie/shopping-fun.json'),
    require('@/assets/lottie/skateboard-skating.json'),
    require('@/assets/lottie/shopping.json'),
    require('@/assets/lottie/dog-walking.json'),
    require('@/assets/lottie/city-car.json'),
    require('@/assets/lottie/biking.json'),
  ];
  return animations[Math.floor(Math.random() * animations.length)];
};

type LoadingStage = 
  | 'preparing'
  | 'generating'
  | 'processing'
  | 'finalizing'
  | 'complete';

const LOADING_STAGES = {
  preparing: {
    title: 'Preparing Your Story',
    description: 'Setting up the creative environment...',
    duration: 3000,
  },
  generating: {
    title: 'Generating Content',
    description: 'Crafting your unique story...',
    duration: 5000,
  },
  processing: {
    title: 'Processing Content',
    description: 'Breaking down sentences and adding translations...',
    duration: 8000,
  },
  finalizing: {
    title: 'Adding Audio',
    description: 'Creating voice narration for your story...',
    duration: 5000,
  },
  complete: {
    title: 'Story Ready!',
    description: 'Your personalized story is ready to explore.',
    duration: 1000,
  },
};

interface LoadingScreenProps {
  currentStage: LoadingStage;
  onStageComplete?: (stage: LoadingStage) => void;
  autoProgress?: boolean;
}

export default function LoadingScreen({ 
  currentStage = 'preparing', 
  onStageComplete,
  autoProgress = true 
}: LoadingScreenProps) {
  const [stage, setStage] = useState<LoadingStage>(currentStage);
  const [progress, setProgress] = useState(0);
  const [randomAnimation] = useState(() => getRandomLoadingAnimation());
  
  // Stage progression logic
  const stages: LoadingStage[] = ['preparing', 'generating', 'processing', 'finalizing', 'complete'];
  const currentStageIndex = stages.indexOf(stage);

  // Auto-progress through stages
  useEffect(() => {
    if (!autoProgress) return;

    const stageConfig = LOADING_STAGES[stage];
    let stageTimeout: ReturnType<typeof setTimeout>;

    // Move to next stage
    stageTimeout = setTimeout(() => {
      const nextIndex = currentStageIndex + 1;
      if (nextIndex < stages.length) {
        setStage(stages[nextIndex]);
      }
      
      if (onStageComplete) {
        onStageComplete(stage);
      }
    }, stageConfig.duration);

    return () => {
      clearTimeout(stageTimeout);
    };
  }, [stage, autoProgress, currentStageIndex, onStageComplete]);

  const stageConfig = LOADING_STAGES[stage];

  return (
    <View className="flex-1 bg-white justify-center items-center px-8">
      {/* Main Loading Animation */}
      <View className="mb-8">
        <LottieView
          source={randomAnimation}
          autoPlay
          loop
          style={{ width: 200, height: 200 }}
        />
      </View>

      {/* Stage Information */}
      <View className="items-center">
        <Text className="text-2xl font-bold text-gray-800 mb-2 text-center">
          {stageConfig.title}
        </Text>
        <Text className="text-base text-gray-600 text-center max-w-xs">
          {stageConfig.description}
        </Text>
      </View>
    </View>
  );
}

// Export individual components for reuse
export { LOADING_STAGES, LoadingScreen, type LoadingStage };
