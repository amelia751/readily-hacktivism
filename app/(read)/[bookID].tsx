import { storage } from '@/lib/appwrite';
import {
  Course,
  fetchCourse,
  useBookChapters,
  useBookData,
  useChapterParagraphs,
  useChapterTokens
} from '@/lib/queries';
import { SmartToken } from '@/utils/smartToken';
import { CalculatedTokenData, getCurrentUserId } from '@/utils/tokenTracking';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, Settings } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, FlatList, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Environment variables (only needed for book cover URL)
const APPWRITE_BOOK_COVER_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_BOOK_COVER_BUCKET_ID;

// Define book and chapter interfaces
interface Book {
  $id: string;
  name: string;
  author: string;
  coverID: string;
  language: string;
  level: number;
  genre: string;
  voice: string;
}

interface Chapter {
  $id: string;
  bookID: string;
  chapter_number: number;
  chapter_name: string;
  name_tokens: string;
}

interface Paragraph {
  $id: string;
  chapterID: string;
  paragraph_number: number;
  paragraph_content: string;
  paragraph_tokens: string;
}

// Helper function to get book cover image URL
const getBookCoverImageUrl = (imageID: string) => {
  if (!APPWRITE_BOOK_COVER_BUCKET_ID) return null;
  try {
    return storage.getFileView(APPWRITE_BOOK_COVER_BUCKET_ID, imageID);
  } catch (error) {
    console.error('Failed to get book cover URL:', error);
    return null;
  }
};

// Skeleton Loading Components
const ChapterTitleSkeleton = () => (
  <View style={styles.chapterTitleContainer}>
    <View style={[styles.skeletonBase, styles.skeletonTitle]} />
  </View>
);

const ChapterContentSkeleton = () => (
  <View style={{ paddingTop: 20 }}>
    {Array.from({ length: 8 }).map((_, index) => (
      <View key={index} style={styles.paragraph}>
        <View style={styles.skeletonParagraph}>
          {Array.from({ length: Math.floor(Math.random() * 3) + 2 }).map((_, lineIndex) => (
            <View
              key={lineIndex}
              style={[
                styles.skeletonBase,
                styles.skeletonLine,
                lineIndex === Math.floor(Math.random() * 3) + 1 ? styles.skeletonLineShort : null
              ]}
            />
          ))}
        </View>
      </View>
    ))}
  </View>
);

const TokenPrefetchSkeleton = () => (
  <View style={{ paddingTop: 20 }}>
    {Array.from({ length: 4 }).map((_, index) => (
      <View key={index} style={styles.paragraph}>
        <View style={styles.skeletonParagraph}>
          {Array.from({ length: 3 }).map((_, lineIndex) => (
            <View
              key={lineIndex}
              style={[
                styles.skeletonBase,
                styles.skeletonLine,
                lineIndex === 2 ? styles.skeletonLineShort : null
              ]}
            />
          ))}
        </View>
      </View>
    ))}
  </View>
);

export default function ChapterScreen() {
  const params = useLocalSearchParams();
  const { bookID } = params;
  
  // Get query client for manual cache population
  const queryClient = useQueryClient();
  
  // State
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [showChapterList, setShowChapterList] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [lineSpacing, setLineSpacing] = useState(1.5);
  // Note: Error handling now managed by query hooks
  
  // Token tracking state
  const [userId, setUserId] = useState<string>('');
  const [tokensPrefetched, setTokensPrefetched] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const chapterListAnim = useRef(new Animated.Value(0)).current;

  // Screen dimensions for layout
  const screenHeight = height - 200; // Account for header and navigation
  const lineHeight = fontSize * lineSpacing;

  // 🚀 CACHED QUERIES - Replace direct database calls with multi-layer caching
  const { data: book, isLoading: loadingBook, error: bookError } = useBookData(bookID as string);
  const { data: chapters = [], isLoading: loadingChapters } = useBookChapters(bookID as string, !!book);
  
  // Current chapter data
  const currentChapter = chapters[selectedChapter];
  const { data: currentChapterParagraphs = [], isLoading: loadingChapter } = useChapterParagraphs(
    currentChapter?.$id || '', 
    !!currentChapter
  );
  
  // Chapter tokens (extracted and cached)
  const { data: chapterTokens = [] } = useChapterTokens(
    currentChapter?.$id || '',
    currentChapter,
    currentChapterParagraphs,
    !!currentChapter && currentChapterParagraphs.length > 0
  );

  // Get course data for current learning language
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || 'en';

  // 🚀 CRITICAL: Set up token tracking query client immediately
  useEffect(() => {
    const setupTokenTracking = async () => {
      const { setTokenTrackingQueryClient } = await import('@/utils/tokenTracking');
      setTokenTrackingQueryClient(queryClient);
      console.log(`⚡ [BOOK SETUP] Token tracking query client configured`);
    };
    setupTokenTracking();
  }, [queryClient]);

  // Note: extractChapterTokens is now handled by the cached useChapterTokens hook

  // Get current user ID for token tracking
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const id = await getCurrentUserId();
        setUserId(id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
      }
    };

    loadUserId();
  }, []);

  // Handle token click callback for learning progress
  const handleTokenClickCallback = (tokenData: CalculatedTokenData) => {
    console.log('📝 [TOKEN] Token learning progress:', tokenData);
  };

  // 🚀 ENHANCED BATCH TOKEN PREFETCHING - Use cached chapter tokens for instant loading
  useEffect(() => {
    if (!userId || !current_learn || !chapterTokens.length) {
      setTokensPrefetched(false);
      return;
    }

    const prefetchChapterTokens = async () => {
      try {
        setTokensPrefetched(false);
        console.log(`🎯 [BOOK CACHED] Using cached chapter tokens (${chapterTokens.length} tokens) for instant highlighting`);
        
        // Import batch function and setup query client 
        const { batchGetTokenData, setTokenTrackingQueryClient } = await import('@/utils/tokenTracking');
        
        // CRITICAL: Ensure UnifiedTokenManager has the query client
        setTokenTrackingQueryClient(queryClient);
        
        // Get token data and populate ALL cache layers
        const startTime = Date.now();
        const batchResults = await batchGetTokenData(userId, current_learn, chapterTokens);
        const duration = Date.now() - startTime;
        
        const cachedCount = Array.from(batchResults.values()).filter(data => data !== null).length;
        
        // 🚀 POPULATE TanStack Query cache for instant SmartToken access
        console.log(`⚡ [BOOK CACHED] Populating query cache for instant token highlighting...`);
        chapterTokens.forEach(token => {
          const tokenData = batchResults.get(token);
          if (tokenData) {
            // Populate TanStack Query cache with exact keys SmartToken expects
            const queryKey = ['tokenData', userId, current_learn, token];
            queryClient.setQueryData(queryKey, tokenData);
            
            // Verify cache was populated
            const verified = queryClient.getQueryData(queryKey) as CalculatedTokenData | undefined;
            if (verified) {
              console.log(`✅ [CACHE VERIFY] Token "${token}" cached with status: ${verified.status}`);
            } else {
              console.error(`❌ [CACHE VERIFY] Failed to cache token "${token}"`);
            }
          }
        });
        
        console.log(`✅ [BOOK CACHED] Instant highlighting ready:`);
        console.log(`   - Cached tokens used: ${chapterTokens.length}`);
        console.log(`   - Successfully cached: ${cachedCount}`);
        console.log(`   - Duration: ${duration}ms`);
        console.log(`   - All caches populated for instant access`);
        
        // Small delay to ensure all async cache operations complete
        await new Promise(resolve => setTimeout(resolve, 50));
        
        console.log(`🎯 [BOOK CACHED] Tokens ready for instant highlighting!`);
        setTokensPrefetched(true);
      } catch (error) {
        console.error('❌ [BOOK CACHED] Token cache setup failed:', error);
        console.log(`⚠️ [BOOK CACHED] Rendering without pre-cached highlighting`);
        setTokensPrefetched(true);
      }
    };

    prefetchChapterTokens();
  }, [userId, current_learn, chapterTokens, queryClient]);

  useEffect(() => {
    if (bookID) {
      // loadBookData(); // Removed as per edit hint
    }
  }, [bookID]);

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

  // 📖 CHAPTER-ONLY LOADING - Load paragraphs and tokens for current chapter only
  useEffect(() => {
    console.log('📋 [CHAPTER LOAD] Chapter selection changed:', {
      selectedChapter,
      chaptersLength: chapters.length,
      currentChapter: chapters[selectedChapter] ? {
        id: chapters[selectedChapter].$id,
        name: chapters[selectedChapter].chapter_name,
        number: chapters[selectedChapter].chapter_number
      } : null
    });
    
    if (chapters.length > 0 && chapters[selectedChapter]) {
      // Clear previous chapter data immediately for better UX
      // setCurrentChapterParagraphs([]); // Removed as per edit hint
      setTokensPrefetched(false);
      
      // Load only the selected chapter's content
      // loadChapterParagraphs(chapters[selectedChapter]); // Removed as per edit hint
    } else {
      console.log('❌ [CHAPTER LOAD] Cannot load paragraphs - missing chapter data');
    }
  }, [selectedChapter, chapters]);

  // const loadBookData = async () => { // Removed as per edit hint
  //   if (!APPWRITE_READ_DATABASE_ID || !APPWRITE_BOOK_COLLECTION_ID || !APPWRITE_CHAPTER_COLLECTION_ID) return;
    
  //   try {
  //     setLoading(true);
  //     setError(null);
      
  //     // Load book details
  //     const bookResponse = await databases.getDocument(
  //       APPWRITE_READ_DATABASE_ID,
  //       APPWRITE_BOOK_COLLECTION_ID,
  //       bookID as string
  //     );
      
  //     setBook(bookResponse as unknown as Book);
  //     console.log('📖 [BOOK] Loaded book:', bookResponse.name);
      
  //     // Load chapters for this book, ordered by chapter_number
  //     const chaptersResponse = await databases.listDocuments(
  //       APPWRITE_READ_DATABASE_ID,
  //       APPWRITE_CHAPTER_COLLECTION_ID,
  //       [
  //         Query.equal('bookID', bookID as string),
  //         Query.orderAsc('chapter_number')
  //       ]
  //     );
      
  //     const chaptersData = chaptersResponse.documents as unknown as Chapter[];
  //     console.log('📚 [CHAPTERS] Raw chapters response:', {
  //       total: chaptersResponse.total,
  //       documentsLength: chaptersResponse.documents.length,
  //       firstChapter: chaptersData[0] ? {
  //         id: chaptersData[0].$id,
  //         bookID: chaptersData[0].bookID,
  //         name: chaptersData[0].chapter_name,
  //         number: chaptersData[0].chapter_number
  //       } : null
  //     });
      
  //     setChapters(chaptersData);
      
  //     // Load paragraphs for first chapter will be triggered by useEffect
      
  //   } catch (error) {
  //     console.error('Failed to load book data:', error);
  //     setError('Failed to load book. Please try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const loadChapterParagraphs = async (chapter: Chapter) => { // Removed as per edit hint
  //   if (!chapter || !APPWRITE_READ_DATABASE_ID || !APPWRITE_PARAGRAPH_COLLECTION_ID) {
  //     console.log('❌ [PARAGRAPHS] Missing required data:', {
  //       chapter: !!chapter,
  //       database: !!APPWRITE_READ_DATABASE_ID,
  //       collection: !!APPWRITE_PARAGRAPH_COLLECTION_ID
  //     });
  //     return;
  //   }
    
  //   try {
  //     setLoadingChapter(true);
  //     console.log('📄 [PARAGRAPHS] Loading paragraphs for chapter:', {
  //       chapterName: chapter.chapter_name,
  //       chapterID: chapter.$id,
  //       chapterNumber: chapter.chapter_number
  //     });
      
  //     // Load paragraphs for current chapter using the chapter's document ID, ordered by paragraph_number
  //     const paragraphsResponse = await databases.listDocuments(
  //       APPWRITE_READ_DATABASE_ID,
  //       APPWRITE_PARAGRAPH_COLLECTION_ID,
  //       [
  //         Query.equal('chapterID', chapter.$id),
  //         Query.orderAsc('paragraph_number')
  //       ]
  //     );
      
  //     console.log('📝 [PARAGRAPHS] Raw response:', {
  //       total: paragraphsResponse.total,
  //       documentsLength: paragraphsResponse.documents.length,
  //       documents: paragraphsResponse.documents
  //     });
      
  //     const paragraphsData = paragraphsResponse.documents as unknown as Paragraph[];
      
  //     console.log('📝 [PARAGRAPHS] Processed paragraphs:', {
  //       count: paragraphsData.length,
  //       firstParagraph: paragraphsData[0] ? {
  //         id: paragraphsData[0].$id,
  //         chapterID: paragraphsData[0].chapterID,
  //         number: paragraphsData[0].paragraph_number,
  //         contentLength: paragraphsData[0].paragraph_content?.length,
  //         hasTokens: !!paragraphsData[0].paragraph_tokens
  //       } : null
  //     });
      
  //     setCurrentChapterParagraphs(paragraphsData);
      
  //   } catch (error) {
  //     console.error('❌ [PARAGRAPHS] Failed to load chapter paragraphs:', error);
  //     setError('Failed to load chapter content. Please try again.');
  //   } finally {
  //     setLoadingChapter(false);
  //   }
  // };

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
    if (selectedChapter < chapters.length - 1) {
      setSelectedChapter(selectedChapter + 1);
    }
  };

  const handleBackToLibrary = () => {
    router.back();
  };

  // Function for dropdown display - only shows "Chapter I" format
  const getChapterDropdownName = (chapter: Chapter): string => {
    const chapterNumber = chapter.chapter_number;
    const romanNumeral = toRomanNumeral(chapterNumber);
    
    // Special case for Chapter 0 - show chapter name if available
    if (chapterNumber === 0) {
      if (chapter.chapter_name && chapter.chapter_name.trim() && chapter.chapter_name !== '0') {
        return chapter.chapter_name;
      }
      // If no chapter name for chapter 0, fall through to regular logic
    }
    
    // Language-specific chapter prefixes
    const chapterPrefixes: Record<string, string> = {
      'en': 'Chapter',
      'es': 'Capítulo',
      'fr': 'Chapitre', 
      'de': 'Kapitel',
      'it': 'Capitolo',
      'pt': 'Capítulo',
      'nl': 'Hoofdstuk',
      'pl': 'Rozdział',
      'ru': 'Глава',
      'tr': 'Bölüm',
      'ar': 'الفصل',
      'hi': 'अध्याय',
      'th': 'บท',
      'vi': 'Chương',
      'id': 'Bab',
      'sw': 'Sura',
      'ja': '第',
      'ko': '제',
      'zh-CN': '第'
    };
    
    const prefix = chapterPrefixes[current_learn] || chapterPrefixes['en'];
    
    // Special formatting for CJK languages
    if (['ja', 'ko', 'zh-CN'].includes(current_learn)) {
      return `${prefix}${chapterNumber}章`;
    }
    
    // For other languages, use Roman numerals
    return `${prefix} ${romanNumeral}`;
  };

  // Function for chapter title display - shows chapter name if available, or "Chapter I" format
  const getChapterTitleName = (chapter: Chapter): string => {
    const chapterNumber = chapter.chapter_number;
    const romanNumeral = toRomanNumeral(chapterNumber);
    
    // Special case for Chapter 0 - only show chapter name if available
    if (chapterNumber === 0) {
      if (chapter.chapter_name && chapter.chapter_name.trim() && chapter.chapter_name !== '0') {
        return chapter.chapter_name;
      }
      // If no chapter name for chapter 0, fall through to regular logic
    }
    
    // If there's a custom chapter name, use it
    if (chapter.chapter_name && chapter.chapter_name.trim() && chapter.chapter_name !== '0') {
      return chapter.chapter_name;
    }
    
    // Otherwise, use language-specific chapter prefix format
    const chapterPrefixes: Record<string, string> = {
      'en': 'Chapter',
      'es': 'Capítulo',
      'fr': 'Chapitre', 
      'de': 'Kapitel',
      'it': 'Capitolo',
      'pt': 'Capítulo',
      'nl': 'Hoofdstuk',
      'pl': 'Rozdział',
      'ru': 'Глава',
      'tr': 'Bölüm',
      'ar': 'الفصل',
      'hi': 'अध्याय',
      'th': 'บท',
      'vi': 'Chương',
      'id': 'Bab',
      'sw': 'Sura',
      'ja': '第',
      'ko': '제',
      'zh-CN': '第'
    };
    
    const prefix = chapterPrefixes[current_learn] || chapterPrefixes['en'];
    
    // Special formatting for CJK languages
    if (['ja', 'ko', 'zh-CN'].includes(current_learn)) {
      return `${prefix}${chapterNumber}章`;
    }
    
    // For other languages, use Roman numerals
    return `${prefix} ${romanNumeral}`;
  };

  // Helper function to convert numbers to Roman numerals
  const toRomanNumeral = (num: number): string => {
    const values = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
    const numerals = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
    
    let result = '';
    for (let i = 0; i < values.length; i++) {
      while (num >= values[i]) {
        result += numerals[i];
        num -= values[i];
      }
    }
    return result;
  };

  // 🚀 PROGRESSIVE RENDERING: Batch SmartToken mounting to prevent UI freezing
  const [renderedTokenCount, setRenderedTokenCount] = useState(0);
  const renderingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Progressive rendering logic - batch size for full page coverage
  useEffect(() => {
    if (tokensPrefetched && currentChapterParagraphs.length > 0) {
      // Calculate total tokens in current chapter
      const totalTokens = currentChapterParagraphs.reduce((total, paragraph) => {
        try {
          const tokens = JSON.parse(paragraph.paragraph_tokens || '[]');
          return total + (Array.isArray(tokens) ? tokens.length : 0);
        } catch {
          return total;
        }
      }, 0);
      
      // Reset and start progressive rendering
      setRenderedTokenCount(0);
      
      const batchSize = 250; // Render 250 tokens at a time for full page coverage
      const renderNextBatch = () => {
        setRenderedTokenCount(prev => {
          const nextCount = Math.min(prev + batchSize, totalTokens);
          
          // Schedule next batch if not complete
          if (nextCount < totalTokens) {
            renderingTimeoutRef.current = setTimeout(renderNextBatch, 16); // ~60fps
          }
          
          return nextCount;
        });
      };
      
      // Start progressive rendering
      renderNextBatch();
    }
    
    // Cleanup timeout on unmount
    return () => {
      if (renderingTimeoutRef.current) {
        clearTimeout(renderingTimeoutRef.current);
      }
    };
  }, [tokensPrefetched, currentChapterParagraphs]);

  const renderParagraphTokens = (paragraph: Paragraph, paragraphIndex: number) => {
    try {
      // Parse the paragraph_tokens JSON string
      const tokens = JSON.parse(paragraph.paragraph_tokens || '[]');
      
      if (!Array.isArray(tokens) || tokens.length === 0) {
        // Fallback to plain text if no tokens
        return paragraph.paragraph_content;
      }

      // 🚀 PROGRESSIVE RENDERING: Calculate tokens rendered so far
      let tokensRenderedBefore = 0;
      for (let i = 0; i < paragraphIndex; i++) {
        try {
          const prevTokens = JSON.parse(currentChapterParagraphs[i].paragraph_tokens || '[]');
          tokensRenderedBefore += Array.isArray(prevTokens) ? prevTokens.length : 0;
        } catch {
          // Skip if can't parse
        }
      }

      // 🚀 PROGRESSIVE RENDERING: Check if this paragraph should show skeleton or tokens
      const paragraphStartPosition = tokensRenderedBefore;
      const paragraphEndPosition = tokensRenderedBefore + tokens.length;
      
      // If the paragraph is completely unrendered, show skeleton
      if (paragraphStartPosition >= renderedTokenCount) {
        return (
          <View style={styles.skeletonParagraph}>
            <View style={[styles.skeletonBase, styles.skeletonLine]} />
            <View style={[styles.skeletonBase, styles.skeletonLine]} />
            <View style={[styles.skeletonBase, styles.skeletonLine, styles.skeletonLineShort]} />
          </View>
        );
      }
      
      // If the paragraph is partially or fully rendered, show the rendered tokens
      const renderedTokens = tokens.map((token: string, index: number) => {
        const tokenPosition = tokensRenderedBefore + index;
        
        // Only render SmartToken if within the current batch
        if (tokenPosition >= renderedTokenCount) {
          return null; // Skip unrendered tokens
        }
        
        return (
          <SmartToken
            key={index}
            token={token}
            userId={userId}
            languageCode={current_learn}
            onTokenClick={handleTokenClickCallback}
            fontSize={fontSize}
            textStyle={{ lineHeight: fontSize * lineSpacing }}
            index={index}
            tokens={tokens}
            preventOrphanPunctuation={true}
          />
        );
      }).filter(Boolean); // Remove null values
      
      // If no tokens were rendered, show skeleton (edge case)
      if (renderedTokens.length === 0) {
        return (
          <View style={styles.skeletonParagraph}>
            <View style={[styles.skeletonBase, styles.skeletonLine]} />
            <View style={[styles.skeletonBase, styles.skeletonLine]} />
            <View style={[styles.skeletonBase, styles.skeletonLine, styles.skeletonLineShort]} />
          </View>
        );
      }
      
      return renderedTokens;
    } catch (error) {
      console.error('Failed to parse paragraph tokens:', error);
      // Fallback to plain text
      return paragraph.paragraph_content;
    }
  };

  // Function to render chapter name tokens for the chapter title
  const renderChapterNameTokens = (chapter: Chapter) => {
    try {
      // Parse the name_tokens JSON string
      const tokens = JSON.parse(chapter.name_tokens || '[]');
      
      if (!Array.isArray(tokens) || tokens.length === 0) {
        // Fallback to the getChapterTitleName function
        return (
          <Text style={styles.chapterTitle}>
            {getChapterTitleName(chapter)}
          </Text>
        );
      }

      return (
        <View style={styles.chapterTitleContainer}>
          <View style={styles.chapterTitleTokens}>
            {tokens.map((token: string, index: number) => (
              <SmartToken
                key={index}
                token={token}
                userId={userId}
                languageCode={current_learn}
                onTokenClick={handleTokenClickCallback}
                fontSize={22} // Same as chapterTitle fontSize
                textStyle={{ 
                  lineHeight: 22 * 1.2,
                  fontWeight: 'bold',
                  color: '#111827',
                  fontFamily: 'Inter-Bold'
                }}
                index={index}
                tokens={tokens}
                preventOrphanPunctuation={true}
              />
            ))}
          </View>
        </View>
      );
    } catch (error) {
      console.error('Failed to parse chapter name tokens:', error);
      // Fallback to plain text
      return (
        <Text style={styles.chapterTitle}>
          {getChapterTitleName(chapter)}
        </Text>
      );
    }
  };

  const renderChapterItem = ({ item, index }: { item: Chapter; index: number }) => (
    <TouchableOpacity 
      style={[styles.chapterItem, selectedChapter === index && styles.selectedChapterItem]}
      onPress={() => handleChapterSelect(index)}
    >
      <Text style={[styles.chapterItemTitle, selectedChapter === index && styles.selectedChapterItemTitle]}>
        {getChapterDropdownName(item)}
      </Text>
      <Text style={styles.chapterItemPages}>
        {/* Show paragraph count or empty for now */}
      </Text>
    </TouchableOpacity>
  );

  if (loadingBook || loadingChapters || loadingChapter) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color="#4f46e5" />
          <Text style={{ color: '#6b7280', marginTop: 16 }}>Loading book...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (bookError || !book) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 8, textAlign: 'center' }}>
            {bookError?.message || 'Book not found'}
          </Text>
          <Text style={{ color: '#6b7280', textAlign: 'center', marginBottom: 24 }}>
            Unable to load the requested book. Please try again.
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#4f46e5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
            onPress={handleBackToLibrary}
          >
            <Text style={{ color: 'white', fontWeight: '600' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const progress = chapters.length > 0 ? ((selectedChapter + 1) / chapters.length) * 100 : 0;
  const bookCoverUrl = book.coverID ? getBookCoverImageUrl(book.coverID) : null;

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
            <Text style={styles.chapterSelectorText}>
              {currentChapter ? getChapterDropdownName(currentChapter) : 'Select Chapter'}
            </Text>
            <ChevronDown size={16} color="#4f46e5" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingsButton}>
            <Settings size={20} color="#111827" strokeWidth={2} />
          </TouchableOpacity>
        </View>

                {/* Chapter Content */}
        <View style={styles.contentContainer}>
          {currentChapter && !loadingChapter ? renderChapterNameTokens(currentChapter) : (
            <ChapterTitleSkeleton />
          )}
          
          <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
            {(loadingChapter || (!tokensPrefetched && currentChapterParagraphs.length > 0)) ? (
              // Show skeleton until BOTH chapter content AND token prefetching are complete
              loadingChapter ? <ChapterContentSkeleton /> : <TokenPrefetchSkeleton />
            ) : currentChapterParagraphs.length > 0 ? (
              // 🚀 PROGRESSIVE RENDERING: Only render tokens when everything is ready
              currentChapterParagraphs.map((paragraph, index) => (
                <View key={paragraph.$id} style={styles.paragraph}>
                  <View style={styles.tokensContainer}>
                    {renderParagraphTokens(paragraph, index)}
                  </View>
                </View>
              ))
            ) : (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 50 }}>
                <Text style={{ color: '#6b7280', textAlign: 'center' }}>
                  No content available for this chapter.
                </Text>
              </View>
            )}
          </ScrollView>
        </View>

        {/* Navigation Footer */}
        <View className={`flex-row items-center justify-center mb-2 mt-1`} 
              style={{ paddingBottom: Platform.OS === 'android' ? 24 : 0 }}>
          <TouchableOpacity 
            className={`p-2 bg-gray-100 rounded-lg mr-6 ${selectedChapter === 0 ? 'opacity-50' : ''}`}
            disabled={selectedChapter === 0}
            onPress={handlePreviousChapter}
          >
            <Ionicons name="chevron-back" size={20} color={selectedChapter === 0 ? "#9ca3af" : "#4f46e5"} />
          </TouchableOpacity>
          
          <Text className="text-base text-gray-700 font-medium mx-2">
            Chapter {selectedChapter + 1} of {chapters.length}
          </Text>
          
          <TouchableOpacity 
            className={`p-2 bg-gray-100 rounded-lg ml-6 ${selectedChapter === chapters.length - 1 ? 'opacity-50' : ''}`}
            disabled={selectedChapter === chapters.length - 1}
            onPress={handleNextChapter}
          >
            <Ionicons name="chevron-forward" size={20} color={selectedChapter === chapters.length - 1 ? "#9ca3af" : "#4f46e5"} />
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
              data={chapters}
              renderItem={renderChapterItem}
              keyExtractor={item => item.$id}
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
    marginBottom: 16,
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
  },
  tokensContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  chapterTitleContainer: {
    marginBottom: 20,
  },
  chapterTitleTokens: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Skeleton Loading Styles
  skeletonBase: {
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
  },
  skeletonTitle: {
    height: 24,
    width: '60%',
    marginBottom: 20,
    alignSelf: 'center',
  },
  skeletonParagraph: {
    marginBottom: 16,
  },
  skeletonLine: {
    height: 18,
    width: '100%',
    marginBottom: 8,
  },
  skeletonLineShort: {
    width: '75%',
  },
});