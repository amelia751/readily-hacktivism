import { router } from 'expo-router';
import { Clock, MessageCircle, Phone, PhoneCall, Search, Star, Users, Video } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface Contact {
  id: string;
  name: string;
  username: string;
  avatar: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  lastSeen?: string;
  isFavorite: boolean;
  language: string;
  flag: string;
  callHistory: {
    lastCall?: string;
    totalCalls: number;
    totalDuration: string;
  };
}

const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'María González',
    username: 'maria_spanish',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'online',
    isFavorite: true,
    language: 'Spanish',
    flag: '🇪🇸',
    callHistory: {
      lastCall: '2 hours ago',
      totalCalls: 15,
      totalDuration: '4h 32m'
    }
  },
  {
    id: '2',
    name: 'Jean-Pierre Dubois',
    username: 'jean_pierre',
    avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'away',
    lastSeen: '1 hour ago',
    isFavorite: true,
    language: 'French',
    flag: '🇫🇷',
    callHistory: {
      lastCall: '1 day ago',
      totalCalls: 8,
      totalDuration: '2h 15m'
    }
  },
  {
    id: '3',
    name: 'Yuki Tanaka',
    username: 'yuki_tanaka',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'busy',
    isFavorite: false,
    language: 'Japanese',
    flag: '🇯🇵',
    callHistory: {
      lastCall: '3 days ago',
      totalCalls: 5,
      totalDuration: '1h 45m'
    }
  },
  {
    id: '4',
    name: 'Hans Mueller',
    username: 'hans_mueller',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'offline',
    lastSeen: '2 days ago',
    isFavorite: false,
    language: 'German',
    flag: '🇩🇪',
    callHistory: {
      lastCall: '1 week ago',
      totalCalls: 3,
      totalDuration: '45m'
    }
  },
  {
    id: '5',
    name: 'Sofia Romano',
    username: 'sofia_italian',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'online',
    isFavorite: true,
    language: 'Italian',
    flag: '🇮🇹',
    callHistory: {
      lastCall: '5 hours ago',
      totalCalls: 12,
      totalDuration: '3h 20m'
    }
  },
  {
    id: '6',
    name: 'Chen Wei',
    username: 'chen_mandarin',
    avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'online',
    isFavorite: false,
    language: 'Mandarin',
    flag: '🇨🇳',
    callHistory: {
      lastCall: 'Never',
      totalCalls: 0,
      totalDuration: '0m'
    }
  }
];

export default function CallListScreen() {
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'recent'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts] = useState<Contact[]>(mockContacts);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return '#10b981';
      case 'away': return '#f59e0b';
      case 'busy': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'away': return 'Away';
      case 'busy': return 'Busy';
      case 'offline': return 'Offline';
      default: return 'Unknown';
    }
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contact.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contact.language.toLowerCase().includes(searchQuery.toLowerCase());
    
    switch (activeTab) {
      case 'favorites':
        return matchesSearch && contact.isFavorite;
      case 'recent':
        return matchesSearch && contact.callHistory.totalCalls > 0;
      case 'all':
      default:
        return matchesSearch;
    }
  });

  const handleVoiceCall = (contactId: string) => {
    router.push(`/(call)/${contactId}?type=voice`);
  };

  const handleVideoCall = (contactId: string) => {
    router.push(`/(call)/${contactId}?type=video`);
  };

  const handleMessage = (contactId: string) => {
    router.push(`/(call)/${contactId}`);
  };

  const renderTabButton = (tab: typeof activeTab, title: string, icon: any) => {
    const IconComponent = icon;
    return (
      <TouchableOpacity
        style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
        onPress={() => setActiveTab(tab)}
      >
        <IconComponent 
          size={20} 
          color={activeTab === tab ? '#4f46e5' : '#6b7280'} 
          strokeWidth={2} 
        />
        <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderContactCard = (contact: Contact) => (
    <View key={contact.id} style={styles.contactCard}>
      <View style={styles.contactInfo}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: contact.avatar }} style={styles.avatar} />
          <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(contact.status) }]} />
          {contact.isFavorite && (
            <View style={styles.favoriteIndicator}>
              <Star size={12} color="#fbbf24" fill="#fbbf24" strokeWidth={1} />
            </View>
          )}
        </View>
        
        <View style={styles.contactDetails}>
          <View style={styles.contactHeader}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactFlag}>{contact.flag}</Text>
          </View>
          <Text style={styles.contactUsername}>@{contact.username}</Text>
          <Text style={styles.contactLanguage}>Native {contact.language} speaker</Text>
          
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, { color: getStatusColor(contact.status) }]}>
              {getStatusText(contact.status)}
            </Text>
            {contact.lastSeen && contact.status === 'offline' && (
              <Text style={styles.lastSeen}> • Last seen {contact.lastSeen}</Text>
            )}
          </View>

          {contact.callHistory.totalCalls > 0 && (
            <View style={styles.callHistory}>
              <Clock size={12} color="#6b7280" strokeWidth={2} />
              <Text style={styles.callHistoryText}>
                {contact.callHistory.totalCalls} calls • {contact.callHistory.totalDuration}
              </Text>
              {contact.callHistory.lastCall !== 'Never' && (
                <Text style={styles.lastCallText}> • Last: {contact.callHistory.lastCall}</Text>
              )}
            </View>
          )}
        </View>
      </View>

      <View style={styles.contactActions}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.messageButton]}
          onPress={() => handleMessage(contact.id)}
        >
          <MessageCircle size={20} color="#6b7280" strokeWidth={2} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.voiceButton]}
          onPress={() => handleVoiceCall(contact.id)}
        >
          <Phone size={20} color="white" strokeWidth={2} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.videoButton]}
          onPress={() => handleVideoCall(contact.id)}
        >
          <Video size={20} color="white" strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <PhoneCall size={24} color="#4f46e5" strokeWidth={2} />
          <Text style={styles.headerTitle}>Language Calls</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#6b7280" strokeWidth={2} />
        <TextInput
          placeholder="Search contacts..."
          placeholderTextColor="#9ca3af"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabNavigation}>
        {renderTabButton('all', 'All', Users)}
        {renderTabButton('favorites', 'Favorites', Star)}
        {renderTabButton('recent', 'Recent', Clock)}
      </View>

      {/* Contacts List */}
      <Animated.View 
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false} style={styles.contactsList}>
          {filteredContacts.length > 0 ? (
            <>
              <Text style={styles.sectionTitle}>
                {activeTab === 'all' ? 'All Contacts' : 
                 activeTab === 'favorites' ? 'Favorite Contacts' : 
                 'Recent Calls'} ({filteredContacts.length})
              </Text>
              {filteredContacts.map(renderContactCard)}
            </>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                {activeTab === 'favorites' ? (
                  <Star size={48} color="#9ca3af" strokeWidth={1} />
                ) : activeTab === 'recent' ? (
                  <Clock size={48} color="#9ca3af" strokeWidth={1} />
                ) : (
                  <Users size={48} color="#9ca3af" strokeWidth={1} />
                )}
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No contacts found' : 
                 activeTab === 'favorites' ? 'No favorite contacts' :
                 activeTab === 'recent' ? 'No recent calls' :
                 'No contacts available'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Try adjusting your search terms' :
                 activeTab === 'favorites' ? 'Mark contacts as favorites to see them here' :
                 activeTab === 'recent' ? 'Your call history will appear here after making calls' :
                 'Add friends to start making language practice calls'}
              </Text>
            </View>
          )}
        </ScrollView>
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
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#1e293b',
    fontFamily: 'Inter-Regular',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 6,
  },
  activeTabButton: {
    backgroundColor: '#ede9fe',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    fontFamily: 'Inter-Medium',
  },
  activeTabButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  contactsList: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  contactCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  favoriteIndicator: {
    position: 'absolute',
    top: -2,
    left: -2,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  contactDetails: {
    flex: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    fontFamily: 'Inter-SemiBold',
    marginRight: 8,
  },
  contactFlag: {
    fontSize: 16,
  },
  contactUsername: {
    fontSize: 14,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 2,
  },
  contactLanguage: {
    fontSize: 12,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    fontFamily: 'Inter-Medium',
  },
  lastSeen: {
    fontSize: 12,
    color: '#94a3b8',
    fontFamily: 'Inter-Regular',
  },
  callHistory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  callHistoryText: {
    fontSize: 11,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
  },
  lastCallText: {
    fontSize: 11,
    color: '#94a3b8',
    fontFamily: 'Inter-Regular',
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  messageButton: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  voiceButton: {
    backgroundColor: '#10b981',
  },
  videoButton: {
    backgroundColor: '#4f46e5',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    backgroundColor: '#f3f4f6',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Inter-Regular',
    paddingHorizontal: 40,
  },
});