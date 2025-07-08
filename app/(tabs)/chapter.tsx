import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Settings, Share } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface Chapter {
  id: string;
  title: string;
  content: string[];
}

// Sample book data
const bookInfo = {
  id: '1',
  title: 'Pride and Prejudice',
  author: 'Jane Austen',
  coverImage: 'https://images.pexels.com/photos/1907785/pexels-photo-1907785.jpeg?auto=compress&cs=tinysrgb&w=300&h=450&fit=crop',
  description: 'A romantic novel of manners that follows the character development of Elizabeth Bennet.',
  category: 'Classic',
  rating: 4.8,
  totalChapters: 61,
  publishedYear: 1813
};

// Sample chapters data
const prideAndPrejudiceChapters: Chapter[] = [
  {
    id: '1',
    title: 'Chapter 1',
    content: [
      "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
      "However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.",
      '"My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?"',
      "Mr. Bennet replied that he had not.",
      '"But it is," returned she; "for Mrs. Long has just been here, and she told me all about it."',
      "Mr. Bennet made no answer.",
      '"Do you not want to know who has taken it?" cried his wife impatiently.',
      '"You want to tell me, and I have no objection to hearing it."',
      "This was invitation enough.",
      '"Why, my dear, you must know, Mrs. Long says that Netherfield is taken by a young man of large fortune from the north of England; that he came down on Monday in a chaise and four to see the place, and was so much delighted with it, that he agreed with Mr. Morris immediately; that he is to take possession before Michaelmas, and some of his servants are to be in the house by the end of next week."'
    ]
  },
  {
    id: '2',
    title: 'Chapter 2',
    content: [
      "Mr. Bennet was among the earliest of those who waited on Mr. Bingley. He had always intended to visit him, though to the last always assuring his wife that he should not go; and till the evening after the visit was paid she had no knowledge of it. It was then disclosed in the following manner. Observing his second daughter employed in trimming a hat, he suddenly addressed her with:",
      '"I hope Mr. Bingley will like it, Lizzy."',
      '"We are not in a way to know what Mr. Bingley likes," said her mother resentfully, "since we are not to visit."',
      '"But you forget, mamma," said Elizabeth, "that we shall meet him at the assemblies, and that Mrs. Long promised to introduce him."',
      '"I do not believe Mrs. Long will do any such thing. She has two nieces of her own. She is a selfish, hypocritical woman, and I have no opinion of her."',
      '"No more have I," said Mr. Bennet; "and I am glad to find that you do not depend on her serving you."'
    ]
  },
  {
    id: '3',
    title: 'Chapter 3',
    content: [
      "Not all that Mrs. Bennet, however, with the assistance of her five daughters, could ask on the subject, was sufficient to draw from her husband any satisfactory description of Mr. Bingley. They attacked him in various ways—with barefaced questions, ingenious suppositions, and distant surmises; but he eluded the skill of them all, and they were at last obliged to accept the second-hand intelligence of their neighbour, Lady Lucas. Her report was highly favourable. Sir William had been delighted with him. He was quite young, wonderfully handsome, extremely agreeable, and, to crown the whole, he meant to be at the next assembly with a large party. Nothing could be more delightful! To be fond of dancing was a certain step towards falling in love; and very lively hopes of Mr. Bingley's heart were entertained.",
      '"If I can but see one of my daughters happily settled at Netherfield," said Mrs. Bennet to her husband, "and all the others equally well married, I shall have nothing to wish for."',
      "In a few days Mr. Bingley returned Mr. Bennet's visit, and sat about ten minutes with him in his library. He had entertained hopes of being admitted to a sight of the young ladies, of whose beauty he had heard much; but he saw only the father. The ladies were somewhat more fortunate, for they had the advantage of ascertaining from an upper window that he wore a blue coat, and rode a black horse."
    ]
  },
  {
    id: '4',
    title: 'Chapter 4',
    content: [
      "When Jane and Elizabeth were alone, the former, who had been cautious in her praise of Mr. Bingley before, expressed to her sister just how very much she admired him.",
      '"He is just what a young man ought to be," said she, "sensible, good-humoured, lively; and I never saw such happy manners!—so much ease, with such perfect good breeding!"',
      '"He is also handsome," replied Elizabeth, "which a young man ought likewise to be, if he possibly can. His character is thereby complete."',
      '"I was very much flattered by his asking me to dance a second time. I did not expect such a compliment."',
      '"Did not you? I did for you. But that is one great difference between us. Compliments always take you by surprise, and me never. What could be more natural than his asking you again? He could not help seeing that you were about five times as pretty as every other woman in the room. No thanks to his gallantry for that. Well, he certainly is very agreeable, and I give you leave to like him. You have liked many a stupider person."'
    ]
  },
  {
    id: '5',
    title: 'Chapter 5',
    content: [
      "Within a short walk of Longbourn lived a family with whom the Bennets were particularly intimate. Sir William Lucas had been formerly in trade in Meryton, where he had made a tolerable fortune, and risen to the honour of knighthood by an address to the king during his mayoralty. The distinction had perhaps been felt too strongly. It had given him a disgust to his business, and to his residence in a small market town; and, in quitting them both, he had removed with his family to a house about a mile from Meryton, denominated from that period Lucas Lodge, where he could think with pleasure of his own importance, and, unshackled by business, occupy himself solely in being civil to all the world. For, though elated by his rank, it did not render him supercilious; on the contrary, he was all attention to everybody. By nature inoffensive, friendly, and obliging, his presentation at St. James's had made him courteous.",
      "Lady Lucas was a very good kind of woman, not too clever to be a valuable neighbour to Mrs. Bennet. They had several children. The eldest of them, a sensible, intelligent young woman, about twenty-seven, was Elizabeth's intimate friend.",
      "That the Miss Lucases and the Miss Bennets should meet to talk over a ball was absolutely necessary; and the morning after the assembly brought the former to Longbourn to hear and to communicate."
    ]
  }
];

export default function ChapterScreen() {
  const params = useLocalSearchParams();
  const { bookId } = params;
  
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [showChapterList, setShowChapterList] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const chapterListAnim = useRef(new Animated.Value(0)).current;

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
    Animated.timing(chapterListAnim, {
      toValue: showChapterList ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showChapterList]);

  const handleChapterSelect = (index: number) => {
    setSelectedChapter(index);
    setShowChapterList(false);
  };

  const handlePreviousChapter = () => {
    if (selectedChapter > 0) {
      setSelectedChapter(selectedChapter - 1);
    }
  };

  const handleNextChapter = () => {
    if (selectedChapter < prideAndPrejudiceChapters.length - 1) {
      setSelectedChapter(selectedChapter + 1);
    }
  };

  const handleBackToLibrary = () => {
    router.back();
  };

  const renderChapterItem = ({ item, index }: { item: Chapter; index: number }) => (
    <TouchableOpacity 
      style={[styles.chapterItem, selectedChapter === index && styles.selectedChapterItem]}
      onPress={() => handleChapterSelect(index)}
    >
      <Text style={[styles.chapterItemTitle, selectedChapter === index && styles.selectedChapterItemTitle]}>
        {item.title}
      </Text>
      <Text style={styles.chapterItemPages}>
        {item.content.length} pages
      </Text>
    </TouchableOpacity>
  );

  const currentChapter = prideAndPrejudiceChapters[selectedChapter];
  const progress = ((selectedChapter + 1) / prideAndPrejudiceChapters.length) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View 
        style={[
          styles.mainContainer,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackToLibrary} style={styles.backButton}>
            <ArrowLeft size={24} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.chapterSelector}
            onPress={() => setShowChapterList(!showChapterList)}
          >
            <Text style={styles.chapterSelectorText}>{currentChapter.title}</Text>
            <ChevronDown size={16} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingsButton}>
            <Settings size={20} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Book Info */}
        <View style={styles.bookInfoContainer}>
          <View style={styles.bookCoverContainer}>
            <Image source={{ uri: bookInfo.coverImage }} style={styles.bookCover} />
          </View>
          
          <View style={styles.bookDetails}>
            <Text style={styles.bookTitle}>{bookInfo.title}</Text>
            <Text style={styles.bookAuthor}>{bookInfo.author}</Text>
            <View style={styles.bookMeta}>
              <Text style={styles.bookMetaText}>{bookInfo.publishedYear}</Text>
              <View style={styles.metaDot} />
              <Text style={styles.bookMetaText}>{bookInfo.totalChapters} chapters</Text>
              <View style={styles.metaDot} />
              <Text style={styles.bookMetaText}>{bookInfo.category}</Text>
            </View>
            
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>
                {Math.round(progress)}% completed
              </Text>
            </View>
          </View>
        </View>

        {/* Chapter Content */}
        <View style={styles.contentContainer}>
          <Text style={styles.chapterTitle}>{currentChapter.title}</Text>
          
          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            {currentChapter.content.map((paragraph, index) => (
              <Text key={index} style={[styles.paragraph, { fontSize }]}>
                {paragraph}
              </Text>
            ))}
          </ScrollView>
        </View>

        {/* Navigation Footer */}
        <View style={styles.footer}>
          <TouchableOpacity 
            style={[styles.navButton, selectedChapter === 0 && styles.disabledButton]}
            onPress={handlePreviousChapter}
            disabled={selectedChapter === 0}
          >
            <ChevronLeft size={20} color={selectedChapter === 0 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
            <Text style={[styles.navButtonText, selectedChapter === 0 && styles.disabledButtonText]}>
              Previous
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.shareButton}>
            <Share size={20} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navButton, selectedChapter === prideAndPrejudiceChapters.length - 1 && styles.disabledButton]}
            onPress={handleNextChapter}
            disabled={selectedChapter === prideAndPrejudiceChapters.length - 1}
          >
            <Text style={[styles.navButtonText, selectedChapter === prideAndPrejudiceChapters.length - 1 && styles.disabledButtonText]}>
              Next
            </Text>
            <ChevronRight size={20} color={selectedChapter === prideAndPrejudiceChapters.length - 1 ? "#9ca3af" : "#4f46e5"} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        {/* Chapter List Overlay */}
        <Animated.View 
          style={[
            styles.chapterListOverlay,
            {
              opacity: chapterListAnim,
              transform: [{
                translateY: chapterListAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-300, 0],
                })
              }],
              pointerEvents: showChapterList ? 'auto' : 'none'
            }
          ]}
        >
          <View style={styles.chapterListContainer}>
            <View style={styles.chapterListHeader}>
              <Text style={styles.chapterListTitle}>Chapters</Text>
              <TouchableOpacity onPress={() => setShowChapterList(false)}>
                <ChevronUp size={20} color="#111827" strokeWidth={2} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={prideAndPrejudiceChapters}
              renderItem={renderChapterItem}
              keyExtractor={item => item.id}
              style={styles.chapterList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  mainContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    padding: 8,
  },
  chapterSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
  },
  chapterSelectorText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4f46e5',
    fontFamily: 'Inter-SemiBold',
  },
  settingsButton: {
    padding: 8,
  },
  bookInfoContainer: {
    flexDirection: 'row',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#f9fafb',
  },
  bookCoverContainer: {
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
  },
  bookDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  bookTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
    fontFamily: 'Inter-Bold',
  },
  bookAuthor: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 8,
    fontFamily: 'Inter-Regular',
  },
  bookMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookMetaText: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#d1d5db',
    marginHorizontal: 8,
  },
  progressContainer: {
    marginTop: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginBottom: 4,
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
    fontFamily: 'Inter-Regular',
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
  chapterTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Inter-Bold',
  },
  contentScroll: {
    flex: 1,
  },
  paragraph: {
    color: '#1f2937',
    lineHeight: 28,
    marginBottom: 16,
    fontFamily: 'Georgia',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 14,
    color: '#4f46e5',
    fontFamily: 'Inter-Medium',
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledButtonText: {
    color: '#9ca3af',
  },
  shareButton: {
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  chapterListOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 10,
  },
  chapterListContainer: {
    maxHeight: height * 0.6,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  chapterListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  chapterListTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'Inter-SemiBold',
  },
  chapterList: {
    marginTop: 12,
  },
  chapterItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  selectedChapterItem: {
    backgroundColor: '#f3f8ff',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginHorizontal: -12,
  },
  chapterItemTitle: {
    fontSize: 16,
    color: '#111827',
    marginBottom: 4,
    fontFamily: 'Inter-Medium',
  },
  selectedChapterItemTitle: {
    color: '#4f46e5',
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  chapterItemPages: {
    fontSize: 12,
    color: '#6b7280',
    fontFamily: 'Inter-Regular',
  }
});