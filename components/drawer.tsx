import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Animated, Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface DrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
  username?: string;
  avatar?: any; // require() or { uri }
}

const Drawer: React.FC<DrawerProps> = ({ visible, onClose, onNavigate, username = '@username', avatar }) => {
  const translateX = React.useRef(new Animated.Value(width)).current;

  React.useEffect(() => {
    Animated.timing(translateX, {
      toValue: visible ? 0 : width,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  return (
    <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: width, height: '100%', zIndex: 100, backgroundColor: 'rgba(0,0,0,0.08)', transform: [{ translateX }] }}>
      <View className="flex-1 bg-white pt-16 px-5 rounded-tl-3xl rounded-bl-3xl shadow-lg">
        {/* Close Button */}
        <TouchableOpacity className="absolute right-5 pt-16 z-10" onPress={onClose}>
          <Ionicons name="close" size={32} color="#222" />
        </TouchableOpacity>
        {/* Profile Section */}
        <View className="items-center mb-8 mt-2">
          <View className="w-[90px] h-[90px] rounded-full bg-[#E6F0F7] items-center justify-center mb-3">
            <Image source={avatar || require('@/assets/images/avatar-placeholder.png')} className="w-[70px] h-[70px] rounded-full" />
          </View>
          <Text className="text-xl font-bold mb-1 text-[#222]">{username}</Text>
          <Text className="text-base text-gray-500 mb-2">View my profile</Text>
          <TouchableOpacity className="flex-row items-center bg-[#00B4D8] rounded-2xl px-5 py-2 mt-1 mb-2">
            <Text className="text-white font-semibold text-base">Upgrade</Text>
            <Ionicons size={18} color="#F9C846" style={{ marginLeft: 6 }} />
          </TouchableOpacity>
        </View>
        {/* Menu Section */}
        <View className="mt-2">
          <Text className="text-base font-bold text-gray-500 mt-4 mb-2 ml-1">App</Text>
          <DrawerItem icon="settings-outline" label="Settings" onPress={() => onNavigate('Settings')} />
          <DrawerItem icon="phone-portrait-outline" label="App mode" onPress={() => onNavigate('AppMode')} />
          <DrawerItem icon="chatbubble-ellipses-outline" label="Direct Messages" onPress={() => onNavigate('DirectMessages')} />
          <DrawerItem icon="people-outline" label="Friends" onPress={() => onNavigate('Friends')} />
          <Text className="text-base font-bold text-gray-500 mt-4 mb-2 ml-1">More</Text>
          <DrawerItem icon="book-outline" label="FAQs" onPress={() => onNavigate('FAQs')} />
          <DrawerItem icon="headset-outline" label="Chat with support" onPress={() => onNavigate('Support')} />
          <DrawerItem icon="bug-outline" label="Report a bug" onPress={() => onNavigate('Bug')} />
          <DrawerItem icon="hand-left-outline" label="Feature requests" onPress={() => onNavigate('FeatureRequests')} />
        </View>
      </View>
    </Animated.View>
  );
};

const DrawerItem = ({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) => (
  <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-200" onPress={onPress}>
    <Ionicons name={icon as any} size={22} color="#888" style={{ marginRight: 16 }} />
    <Text className="text-lg text-[#444] font-normal">{label}</Text>
  </TouchableOpacity>
);

export default Drawer; 