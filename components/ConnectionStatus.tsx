import { RefreshCw, Wifi, WifiOff } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';

interface ConnectionStatusProps {
  isVisible: boolean;
  status: 'connected' | 'disconnected' | 'reconnecting';
  onTimeout?: () => void;
  onRetry?: () => void;
  timeoutDuration?: number;
}

export default function ConnectionStatus({ 
  isVisible, 
  status, 
  onTimeout, 
  onRetry,
  timeoutDuration = 5000 
}: ConnectionStatusProps) {
  const slideAnim = useRef(new Animated.Value(100)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isVisible) {
      // Slide up
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();

      // Set timeout to hide automatically
      if (timeoutDuration > 0) {
        timeoutRef.current = setTimeout(() => {
          onTimeout?.();
        }, timeoutDuration);
      }
    } else {
      // Slide down
      Animated.spring(slideAnim, {
        toValue: 100,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();

      // Clear timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isVisible, slideAnim, onTimeout, timeoutDuration]);

  const getStatusConfig = () => {
    switch (status) {
      case 'reconnecting':
        return {
          icon: <RefreshCw size={16} color="#374151" strokeWidth={2} className="animate-spin" />,
          text: 'Reconnecting...',
          subtitle: 'Please wait while we restore your connection',
          tappable: false
        };
      case 'disconnected':
        return {
          icon: <WifiOff size={16} color="#374151" strokeWidth={2} />,
          text: 'Connection lost',
          subtitle: 'Tap to retry connection',
          tappable: true
        };
      case 'connected':
        return {
          icon: <Wifi size={16} color="#374151" strokeWidth={2} />,
          text: 'Connected',
          subtitle: null,
          tappable: false
        };
      default:
        return {
          icon: <Wifi size={16} color="#6b7280" strokeWidth={2} />,
          text: 'Unknown status',
          subtitle: null,
          tappable: false
        };
    }
  };

  const config = getStatusConfig();

  const handlePress = () => {
    if (config.tappable && onRetry) {
      onRetry();
    }
  };

  if (!isVisible) return null;

  const ContentComponent = config.tappable ? TouchableOpacity : View;

  return (
    <Animated.View
      className="absolute bottom-0 left-0 right-0 z-50"
      style={{
        transform: [{ translateY: slideAnim }],
      }}
    >
      <View className="mx-4 mb-4">
        <ContentComponent 
          className={`bg-white border border-gray-200 rounded-xl p-4 shadow-sm ${config.tappable ? 'active:opacity-80' : ''}`}
          onPress={config.tappable ? handlePress : undefined}
          activeOpacity={config.tappable ? 0.8 : 1}
          style={{
            shadowColor: '#000',
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 3.84,
            elevation: 5,
          }}
        >
          <View className="flex-row items-center">
            <View className="bg-gray-50 rounded-full p-2 mr-3">
              {config.icon}
            </View>
            <View className="flex-1">
              <Text className="text-gray-900 font-medium text-sm">
                {config.text}
              </Text>
              {config.subtitle && (
                <Text className="text-gray-500 text-xs mt-1">
                  {config.subtitle}
                </Text>
              )}
            </View>
            {status === 'reconnecting' && (
              <View className="ml-2">
                <View className="flex-row space-x-1">
                  <View className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" />
                  <View className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                  <View className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                </View>
              </View>
            )}
          </View>
        </ContentComponent>
      </View>
    </Animated.View>
  );
} 