import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Text, View } from 'react-native';

type LoadingStage = 
  | 'preparing'
  | 'generating'
  | 'processing'
  | 'finalizing'
  | 'complete';

const LOADING_STAGES: {
  [key in LoadingStage]: {
    title: string;
    description: string;
  };
} = {
  preparing: {
    title: 'Preparing Story',
    description: 'Getting everything ready...',
  },
  generating: {
    title: 'Generating Story',
    description: 'Creating a unique story for you...',
  },
  processing: {
    title: 'Processing Content',
    description: 'Making sure everything is perfect...',
  },
  finalizing: {
    title: 'Almost Done',
    description: 'Adding final touches...',
  },
  complete: {
    title: 'Story Ready!',
    description: 'Your story is ready to read.',
  },
};

interface LoadingScreenProps {
  currentStage?: LoadingStage;
  onStageComplete?: () => void;
  autoProgress?: boolean;
}

export default function LoadingScreen({ 
  currentStage = 'preparing', 
  onStageComplete,
  autoProgress = true 
}: LoadingScreenProps) {
  const [stage, setStage] = useState<LoadingStage>(currentStage);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  // Stage progression logic
  const stages: LoadingStage[] = ['preparing', 'generating', 'processing', 'finalizing', 'complete'];
  const currentStageIndex = stages.indexOf(stage);

  // Auto-progress through stages
  useEffect(() => {
    if (!autoProgress) return;

    const stageConfig = LOADING_STAGES[stage];
    let stageTimeout: ReturnType<typeof setTimeout>;

    if (stage !== 'complete') {
      stageTimeout = setTimeout(() => {
        // Fade out current stage
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          // Move to next stage
          const nextStage = stages[currentStageIndex + 1];
          setStage(nextStage);
          
          // Notify parent of stage completion
          if (onStageComplete) {
            onStageComplete();
          }

          // Fade in new stage
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }).start();
        });
      }, 2000); // Each stage lasts 2 seconds
    }

    return () => {
      if (stageTimeout) clearTimeout(stageTimeout);
    };
  }, [stage, autoProgress]);

  const stageConfig = LOADING_STAGES[stage];

  return (
    <View className="flex-1 bg-white justify-center items-center px-8">
      {/* Loading Indicator */}
      <View className="mb-8">
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>

      {/* Stage Information */}
      <Animated.View className="items-center" style={{ opacity: fadeAnim }}>
        <Text className="text-2xl font-bold text-gray-800 mb-2 text-center">
          {stageConfig.title}
        </Text>
        <Text className="text-base text-gray-600 text-center max-w-xs">
          {stageConfig.description}
        </Text>
      </Animated.View>
    </View>
  );
}

// Export individual components for reuse
export { LOADING_STAGES, LoadingScreen, type LoadingStage };
