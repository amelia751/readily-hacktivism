import { APPWRITE_RESOURCE_DATABASE_ID, databases, Query } from '@/lib/appwrite';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, Text, TouchableOpacity, View } from 'react-native';

const APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID;

interface ContinueOrStartOverSheetProps {
  visible: boolean;
  onContinue: () => void;
  onStartOver: () => void;
  onClose: () => void;
  userID: string;
  scenarioID: string;
}

const ContinueOrStartOverSheet: React.FC<ContinueOrStartOverSheetProps> = ({
  visible,
  onContinue,
  onStartOver,
  onClose,
  userID,
  scenarioID,
}) => {
  const [loading, setLoading] = useState(true);
  const [hasMessages, setHasMessages] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const checkMessages = async () => {
      setLoading(true);
      setHasMessages(false);
      try {
        if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) return;
        const res = await databases.listDocuments(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
          [
            Query.equal('scenarioID', scenarioID),
            Query.equal('userID', userID),
            Query.limit(1),
          ]
        );
        if (!cancelled) setHasMessages(res.documents.length > 0);
      } catch (e) {
        if (!cancelled) setHasMessages(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    checkMessages();
    return () => { cancelled = true; };
  }, [visible, userID, scenarioID]);

  const handleStartOver = async () => {
    setDeleting(true);
    try {
      if (!APPWRITE_RESOURCE_DATABASE_ID || !APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID) return;
      // Get all message docs for this user and scenario
      const res = await databases.listDocuments(
        APPWRITE_RESOURCE_DATABASE_ID,
        APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
        [
          Query.equal('scenarioID', scenarioID),
          Query.equal('userID', userID),
          Query.limit(100), // adjust if needed
        ]
      );
      // Delete all found docs
      await Promise.all(res.documents.map((doc: any) =>
        databases.deleteDocument(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_MESSAGE_COLLECTION_ID,
          doc.$id
        )
      ));
      setDeleting(false);
      onStartOver();
    } catch (e) {
      setDeleting(false);
      // Optionally show error
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-3xl px-6 py-8 relative">
          {/* Close Button */}
          <TouchableOpacity 
            onPress={onClose} 
            className="absolute right-4 top-4 w-10 h-10 rounded-full bg-gray-100 items-center justify-center z-10"
          >
            <Ionicons name="close" size={20} color="#6b7280" />
          </TouchableOpacity>
          
          {/* Header */}
          <View className="items-center mb-8">
            <View className="w-20 h-20 rounded-2xl bg-indigo-100 items-center justify-center mb-4">
              <Image source={require('@/assets/features/roleplay.png')} className="w-12 h-12" />
            </View>
            <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
              Continue where you left off?
            </Text>
            <Text className="text-base text-gray-500 text-center px-4">
              You have a conversation in progress
            </Text>
          </View>

          {/* Loading State */}
          {loading ? (
            <View className="py-12 items-center">
              <ActivityIndicator size="large" color="#4f46e5" />
              <Text className="mt-4 text-gray-500 text-center">Checking your progress...</Text>
            </View>
          ) : hasMessages ? (
            /* Has Messages - Show Continue & Start Over */
            <View>
              <TouchableOpacity
                className={`bg-indigo-600 rounded-2xl py-4 px-6 flex-row items-center justify-center ${deleting ? 'opacity-50' : ''}`}
                onPress={onContinue}
                disabled={deleting}
              >
                <Ionicons name="play" size={20} color="white" className="mr-2" />
                <Text className="text-white text-lg font-semibold ml-2">Continue Conversation</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                className={`bg-gray-100 rounded-2xl py-4 px-6 flex-row items-center justify-center mt-3 ${deleting ? 'opacity-50' : ''}`}
                onPress={handleStartOver}
                disabled={deleting}
              >
                <Ionicons name="refresh" size={20} color="#4f46e5" className="mr-2" />
                <Text className="text-indigo-600 text-lg font-semibold ml-2">
                  {deleting ? 'Deleting...' : 'Start Over'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* No Messages - Show Start Button */
            <TouchableOpacity
              className={`bg-indigo-600 rounded-2xl py-4 px-6 flex-row items-center justify-center ${deleting ? 'opacity-50' : ''}`}
              onPress={onContinue}
              disabled={deleting}
            >
              <Ionicons name="chatbubble-ellipses" size={20} color="white" className="mr-2" />
              <Text className="text-white text-lg font-semibold ml-2">Start Conversation</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ContinueOrStartOverSheet; 