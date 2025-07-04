import React, { useEffect, useRef } from 'react';
import { Animated, LayoutChangeEvent, Text, TouchableOpacity, View } from 'react-native';

interface TabsProps {
  tabs: { key: string; label: string }[];
  activeTab: string;
  onTabChange: (key: string) => void;
  variant?: 'primary' | 'secondary';
}

export default function Tabs({
  tabs,
  activeTab,
  onTabChange,
  variant = 'primary',
}: TabsProps) {
  const [tabWidths, setTabWidths] = React.useState<{ [key: string]: number }>({});
  const [tabPositions, setTabPositions] = React.useState<{ [key: string]: number }>({});
  const indicatorAnim = useRef(new Animated.Value(0)).current;
  const indicatorWidthAnim = useRef(new Animated.Value(0)).current;

  // Update indicator position when active tab changes
  useEffect(() => {
    const position = tabPositions[activeTab] || 0;
    const width = tabWidths[activeTab] || 0;

    Animated.parallel([
      Animated.spring(indicatorAnim, {
        toValue: position,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(indicatorWidthAnim, {
        toValue: width,
        tension: 50,
        friction: 7,
        useNativeDriver: false,
      }),
    ]).start();
  }, [activeTab, tabPositions, tabWidths]);

  const handleTabLayout = (key: string) => (event: LayoutChangeEvent) => {
    const { width, x } = event.nativeEvent.layout;
    setTabWidths(prev => ({ ...prev, [key]: width }));
    setTabPositions(prev => ({ ...prev, [key]: x }));
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          container: 'bg-gray-100 p-1 rounded-lg',
          tab: 'rounded-md',
          activeTab: 'bg-white shadow',
          text: 'text-gray-600',
          activeText: 'text-gray-900',
          indicator: 'bg-white shadow',
        };
      default:
        return {
          container: 'border-b border-gray-200',
          tab: '',
          activeTab: '',
          text: 'text-gray-500',
          activeText: 'text-blue-600',
          indicator: 'bg-blue-600',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <View className={`relative ${styles.container}`}>
      <View className="flex-row">
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            onLayout={handleTabLayout(tab.key)}
            className={`
              px-4 py-2
              ${styles.tab}
              ${activeTab === tab.key ? styles.activeTab : ''}
            `}
          >
            <Text
              className={`
                text-sm font-medium
                ${activeTab === tab.key ? styles.activeText : styles.text}
              `}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Animated Indicator */}
      <Animated.View
        className={`absolute bottom-0 h-0.5 ${styles.indicator}`}
        style={{
          transform: [{ translateX: indicatorAnim }],
          width: indicatorWidthAnim,
        }}
      />
    </View>
  );
} 