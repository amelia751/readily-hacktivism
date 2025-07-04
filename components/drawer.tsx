import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface DrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: () => void;
  username?: string;
  avatar?: any; // require() or { uri }
}

export default function Drawer({ visible, onClose, onNavigate, username = '@user', avatar }: DrawerProps) {
  const router = useRouter();
  const slideAnim = useRef(new Animated.Value(-width)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: -width,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View className="absolute inset-0 z-50">
      {/* Backdrop */}
      <Animated.View 
        className="absolute inset-0 bg-black/30"
        style={{ opacity: fadeAnim }}
        onTouchEnd={onClose}
      />
      
      {/* Drawer Content */}
      <Animated.View 
        className="absolute top-0 bottom-0 left-0 w-80 bg-white"
        style={{
          transform: [{ translateX: slideAnim }],
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.25,
          shadowRadius: 3.84,
          elevation: 5,
        }}
      >
        <SafeAreaView className="flex-1">
          {/* Header */}
          <View className="px-6 py-4 border-b border-gray-200">
            <Text className="text-lg font-semibold text-gray-900">{username}</Text>
          </View>

          {/* Menu Items */}
          <View className="flex-1 px-2 py-2">
            <TouchableOpacity
              className="px-4 py-3 rounded-lg active:bg-gray-100"
              onPress={() => {
                onNavigate();
                router.push('/settings');
              }}
            >
              <Text className="text-base text-gray-900">Settings</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="px-4 py-3 rounded-lg active:bg-gray-100"
              onPress={() => {
                onNavigate();
                router.push('/help');
              }}
            >
              <Text className="text-base text-gray-900">Help & Support</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const DrawerItem = ({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) => (
  <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-200" onPress={onPress}>
    <Ionicons name={icon as any} size={22} color="#888" style={{ marginRight: 16 }} />
    <Text className="text-lg text-[#444] font-normal">{label}</Text>
  </TouchableOpacity>
); 