import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
import { PART_OF_SPEECH_MAP } from '@/constants/partOfSpeech';
import {
  account,
  APPWRITE_VOCAB_AUDIO_BUCKET_ID,
  arrayToTranslations,
  fetchWithJwt,
  getDictionaryEntries,
  getTranslationFromArray,
  getUsageEntry,
  saveTermToAppwrite,
  storage
} from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { dictionaryCache, smartDictionaryCache } from '@/lib/redis';
import { useDictionaryStore } from '@/store/useDictionaryStore';
import { deleteTokenFromDatabase } from '@/utils/tokenTracking';
import { processUsage } from '@/utils/usageProcessor';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import uuid from 'react-native-uuid';


const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";


// Global lookup queue to prevent too many simultaneous database calls
let activeLookups = 0;
const MAX_CONCURRENT_LOOKUPS = 3;
const lookupQueue: (() => void)[] = [];


// ============================================================================
// ENHANCED LRU CACHE WITH SIZE LIMITS
// ============================================================================


class LRUCache<K, V> {
 private cache = new Map<K, V>();
 private maxSize: number;


 constructor(maxSize: number = 50) {
   this.maxSize = maxSize;
 }


 get(key: K): V | undefined {
   if (this.cache.has(key)) {
     // Move to end (most recently used)
     const value = this.cache.get(key)!;
     this.cache.delete(key);
     this.cache.set(key, value);
     return value;
   }
   return undefined;
 }


 set(key: K, value: V): void {
   if (this.cache.has(key)) {
     // Update existing
     this.cache.delete(key);
   } else if (this.cache.size >= this.maxSize) {
     // Remove least recently used (first item)
     const firstKey = this.cache.keys().next().value;
     if (firstKey !== undefined) {
       this.cache.delete(firstKey);
     }
   }
   this.cache.set(key, value);
 }


 has(key: K): boolean {
   return this.cache.has(key);
 }


 clear(): void {
   this.cache.clear();
 }


 size(): number {
   return this.cache.size;
 }


 getStats() {
   return {
     size: this.cache.size,
     maxSize: this.maxSize,
     usage: `${this.cache.size}/${this.maxSize} (${Math.round((this.cache.size / this.maxSize) * 100)}%)`
   };
 }
}


// ============================================================================
// CACHE PERFORMANCE MONITOR
// ============================================================================


class CacheMonitor {
 private static instance: CacheMonitor;
 private hits = 0;
 private misses = 0;
 private errors = 0;
 private aiGenerations = 0;
 private startTime = Date.now();


 static getInstance(): CacheMonitor {
   if (!CacheMonitor.instance) {
     CacheMonitor.instance = new CacheMonitor();
   }
   return CacheMonitor.instance;
 }


 recordHit(source: 'component' | 'redis' | 'database') {
   this.hits++;
   console.log(`📊 [CACHE HIT] Source: ${source} | Hit Rate: ${this.getHitRate()}%`);
 }


 recordMiss() {
   this.misses++;
 }


 recordError() {
   this.errors++;
 }


 recordAIGeneration() {
   this.aiGenerations++;
 }


 getHitRate(): number {
   const total = this.hits + this.misses;
   return total > 0 ? Math.round((this.hits / total) * 100) : 0;
 }


 getStats() {
   const uptime = Math.round((Date.now() - this.startTime) / 1000);
   return {
     hitRate: this.getHitRate(),
     hits: this.hits,
     misses: this.misses,
     errors: this.errors,
     aiGenerations: this.aiGenerations,
     uptimeSeconds: uptime,
     performance: this.hits > 10 ? (this.getHitRate() > 80 ? 'Excellent' : this.getHitRate() > 60 ? 'Good' : 'Poor') : 'Warming up'
   };
 }


 reset() {
   this.hits = 0;
   this.misses = 0;
   this.errors = 0;
   this.aiGenerations = 0;
   this.startTime = Date.now();
 }
}


// Global instances
const lookupLRUCache = new LRUCache<string, any>(50); // Max 50 cached lookups
const cacheMonitor = CacheMonitor.getInstance();


// ============================================================================
// CACHE INVALIDATION UTILITIES
// ============================================================================


const cacheInvalidation = {
 // Clear all caches for a specific term
 async invalidateTerm(language: string, term: string) {
   // Normalize term for consistent cache invalidation
   const normalizedTerm = normalizeWordForLookup(term);
   const cacheKey = `${language}-${normalizedTerm}`;
  
   // Clear component cache
   lookupLRUCache.clear();
  
   // Clear Redis caches
   try {
     await dictionaryCache.set(language, normalizedTerm, []); // Clear by setting empty
     await smartDictionaryCache.set(language, normalizedTerm, ''); // Clear AI cache
     console.log(`🔄 [CACHE] Invalidated all caches for: ${language}:${normalizedTerm}`);
   } catch (error) {
     console.error('Failed to invalidate Redis cache:', error);
   }
 },


 // Clear all component caches (useful for memory management)
 clearComponentCache() {
   lookupLRUCache.clear();
   console.log('🧹 [CACHE] Component cache cleared');
 },


 // Get cache stats for debugging
 getComponentCacheStats() {
   return lookupLRUCache.getStats();
 }
};


// Helper to strip code fences from LLM output
function stripCodeFences(str: string) {
 return str.replace(/^```json\s*/i, '')
   .replace(/^```\s*/i, '')
   .replace(/```$/i, '')
   .trim();
}

// Helper to normalize words for dictionary lookup by removing punctuation
function normalizeWordForLookup(word: string): string {
 // Remove common punctuation marks but preserve letters, numbers, spaces, hyphens, and apostrophes
 // This handles cases like: ¡Hola!, "hello", (word), etc.
 const cleaned = word
   // Remove leading punctuation: ¡¿"'«»„"‚''()[]{}<>
   .replace(/^[¡¿"'«»„"‚''()\[\]{}<>¨´`~^°§¶†‡•‰‱※‼‽⁇⁈⁉⁎⁏⁐⁑⁒⁓⁔⁕⁖⁗⁘⁙⁚⁛⁜⁝⁞⁺⁻⁼⁽⁾ⁿ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎]+/, '')
   // Remove trailing punctuation: !?.,:;"'«»„"‚''()[]{}<>
   .replace(/[!?.,:;"'«»„"‚''()\[\]{}<>¨´`~^°§¶†‡•‰‱※‼‽⁇⁈⁉⁎⁏⁐⁑⁒⁓⁔⁕⁖⁗⁘⁙⁚⁛⁜⁝⁞⁺⁻⁼⁽⁾ⁿ₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎]+$/, '')
   // Remove remaining special punctuation that shouldn't be in dictionary terms
   .replace(/[¡¿"'«»„"‚''()<>¨´`~^°§¶†‡•‰‱※‼‽⁇⁈⁉⁎⁏⁐⁑⁒⁓⁔⁕⁖⁗⁘⁙⁚⁛⁜⁝⁞]/g, '')
   .toLowerCase()
   .trim();
 
 return cleaned;
}


function buildPrompt(current_learn: string, text: string) {
 return `You are a multilingual language teacher.


Some words have multiple meanings, usages, or grammatical roles.
For the term "${text}" in the ${current_learn} language:


- If the term has only one major meaning/usage/role, output a single object (still in an array).
- If the term has more than one major meaning/usage/role (for example, noun/verb/adjective, or clearly distinct senses), output a separate object for each in a JSON array.


IMPORTANT: Keep definitions concise and minimal. Prefer single-word translations when possible. For example, instead of "common, ordinary, general, average, normal", just use "common". Only include multiple synonyms if they represent truly different meanings or contexts.


When categorizing the part of speech, always use the English term for the part of speech. Possible part of speech categories include (but are not limited to):
 - noun
 - verb
 - adjective
 - adverb
 - pronoun
 - preposition
 - conjunction
 - interjection
 - determiner
 - article
 - auxiliary verb
 - modal verb
 - participle
 - gerund
 - infinitive
 - numeral
 - classifier
 - particle
 - proper noun
 - phrasal verb
 - idiom
 - expression
 - collocation
 - contraction
 - prefix
 - suffix
 - root
 - clause
 - sentence
 - phrase
 - abbreviation
 - acronym
 - exclamation
 - quantifier
 - possessive
 - comparative
 - superlative
 - other (if none of the above)


For each object, include:
  - "category" ("word", "idiom", "grammar", etc.)
  - "term" (the main word in ${current_learn})
  - "partOfSpeech" (for "word" category, always in English, chosen from the list above)
  - "pronunciation": For zh-CN, use pinyin; for hi/ja/ko, use romanized; for all others, use IPA.
  - "translations": definition of the term in **every language** in the following list, as an object with keys for each language code and { definition: ... } as value (see example below)
  - "usage": a natural usage sentence in ${current_learn} for this meaning/role (no translation)


**Return your response as a JSON array (with one or more objects as appropriate).**


Here is a sample output for the English word "command" (noun and verb):

[
  {
    "category": "word",
    "term": "command",
    "partOfSpeech": "noun",
    "pronunciation": "kəˈmænd",
    "translations": {
      "ar":   { "definition": "أمر" },
      "bn":   { "definition": "আদেশ" },
      "zh-CN":{ "definition": "命令" },
      "zh-TW":{ "definition": "命令" },
      "cs":   { "definition": "příkaz" },
      "da":   { "definition": "kommando" },
      "nl":   { "definition": "bevel" },
      "en":   { "definition": "an order" },
      "et":   { "definition": "käsk" },
      "fil":  { "definition": "utos" },
      "fi":   { "definition": "käsky" },
      "fr":   { "definition": "ordre" },
      "de":   { "definition": "Befehl" },
      "el":   { "definition": "εντολή" },
      "gu":   { "definition": "આદેશ" },
      "he":   { "definition": "פקודה" },
      "hi":   { "definition": "आदेश" },
      "hu":   { "definition": "parancs" },
      "id":   { "definition": "perintah" },
      "it":   { "definition": "comando" },
      "ja":   { "definition": "命令" },
      "kn":   { "definition": "ಆಜ್ಞೆ" },
      "ko":   { "definition": "명령" },
      "lv":   { "definition": "komanda" },
      "lt":   { "definition": "įsakymas" },
      "ms":   { "definition": "arahan" },
      "ml":   { "definition": "ആജ്ഞ" },
      "mr":   { "definition": "आदेश" },
      "no":   { "definition": "kommando" },
      "pl":   { "definition": "rozkaz" },
      "pt":   { "definition": "ordem" },
      "ro":   { "definition": "comandă" },
      "ru":   { "definition": "приказ" },
      "sk":   { "definition": "príkaz" },
      "sl":   { "definition": "ukaz" },
      "es":   { "definition": "orden" },
      "sv":   { "definition": "kommando" },
      "ta":   { "definition": "கட்டளை" },
      "te":   { "definition": "ఆదేశం" },
      "th":   { "definition": "คำสั่ง" },
      "tr":   { "definition": "emir" },
      "uk":   { "definition": "наказ" },
      "ur":   { "definition": "حکم" },
      "vi":   { "definition": "mệnh lệnh" }
    },
    "usage": "The general gave a command to the troops."
  },
  {
    "category": "word",
    "term": "command",
    "partOfSpeech": "verb",
    "pronunciation": "kəˈmænd",
    "translations": {
      "ar":   { "definition": "يأمر" },
      "bn":   { "definition": "আদেশ দেওয়া" },
      "zh-CN":{ "definition": "命令" },
      "zh-TW":{ "definition": "下令" },
      "cs":   { "definition": "přikázat" },
      "da":   { "definition": "befale" },
      "nl":   { "definition": "bevelen" },
      "en":   { "definition": "to order" },
      "et":   { "definition": "käskima" },
      "fil":  { "definition": "mag-utos" },
      "fi":   { "definition": "käskeä" },
      "fr":   { "definition": "ordonner" },
      "de":   { "definition": "befehlen" },
      "el":   { "definition": "διατάζω" },
      "gu":   { "definition": "આદેશ આપવો" },
      "he":   { "definition": "לצוות" },
      "hi":   { "definition": "आदेश देना" },
      "hu":   { "definition": "parancsolni" },
      "id":   { "definition": "memerintah" },
      "it":   { "definition": "comandare" },
      "ja":   { "definition": "命じる" },
      "kn":   { "definition": "ಆಜ್ಞೆ ನೀಡು" },
      "ko":   { "definition": "명령하다" },
      "lv":   { "definition": "komandēt" },
      "lt":   { "definition": "įsakyti" },
      "ms":   { "definition": "memerintah" },
      "ml":   { "definition": "ആജ്ഞാപിക്കുക" },
      "mr":   { "definition": "आदेश देणे" },
      "no":   { "definition": "befale" },
      "pl":   { "definition": "rozkazywać" },
      "pt":   { "definition": "ordenar" },
      "ro":   { "definition": "a comanda" },
      "ru":   { "definition": "приказывать" },
      "sk":   { "definition": "prikázať" },
      "sl":   { "definition": "ukazati" },
      "es":   { "definition": "ordenar" },
      "sv":   { "definition": "befalla" },
      "ta":   { "definition": "கட்டளையிடு" },
      "te":   { "definition": "ఆదేశించడం" },
      "th":   { "definition": "สั่ง" },
      "tr":   { "definition": "emretmek" },
      "uk":   { "definition": "наказувати" },
      "ur":   { "definition": "حکم دینا" },
      "vi":   { "definition": "ra lệnh" }
    },
    "usage": "He commands the army."
  }
]



ALWAYS include every language in translations, even if there is not a direct equivalent: use a concise descriptive definition.


IMPORTANT: If a single definition has multiple meanings or translations, separate them with commas, NOT semicolons. For example: English translation of "你好" should be "Hello, Hi" instead of "Hello; Hi".


Here is the term: "${text}";
`;
}


// Download TTS audio to cache
async function downloadToLocal(uri: string, fileName: string): Promise<string> {
 if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
 const localUri = FileSystem.cacheDirectory + fileName;
 const { uri: downloadedUri } = await FileSystem.downloadAsync(uri, localUri);
 return downloadedUri;
}


interface SmartDictionaryRef {
 openModal: () => void;
 clearCache: () => void;
 getCacheStats: () => { performance: any; componentCache: any };
 invalidateTerm: (language: string, term: string) => Promise<void>;
}


const SmartDictionary = React.forwardRef<SmartDictionaryRef, {
 word: string,
 fontFamily?: string,
 fontSize?: number,
 lineSpacing?: number,
 hideClickableText?: boolean,
 onTokenDeleted?: () => void
}>(({ word, fontFamily, fontSize, lineSpacing, hideClickableText = false, onTokenDeleted }, ref) => {
 const [modalVisible, setModalVisible] = useState(false);


 // Expose methods through ref
 React.useImperativeHandle(ref, () => ({
   openModal: () => setModalVisible(true),
   clearCache: () => cacheInvalidation.clearComponentCache(),
   getCacheStats: () => ({
     performance: cacheMonitor.getStats(),
     componentCache: lookupLRUCache.getStats()
   }),
   invalidateTerm: async (language: string, term: string) => {
     await cacheInvalidation.invalidateTerm(language, term);
   }
 }));
 const [entries, setEntries] = useState<any[]>([]);
 const [audioID, setAudioID] = useState<string | null>(null);
 const [audioUri, setAudioUri] = useState<string | null>(null);
 const [audioLoading, setAudioLoading] = useState(false);
 const [loading, setLoading] = useState(false);
 const [userId, setUserId] = useState('');
 const [userLoading, setUserLoading] = useState(true);
 const [userError, setUserError] = useState('');
 const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
 const [masterStates, setMasterStates] = useState<{ [key: string]: boolean }>({});
 const [usageTranslations, setUsageTranslations] = useState<{ [key: string]: string }>({});
 const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
 const course: Course = courseRaw || {};
 const current_learn = course.current_learn || '';
 const current_instruct = course.current_instruct || '';


 // Cache for dictionary lookups to avoid redundant database calls
 // Removed old lookupCache state - now using global LRU cache


 useEffect(() => {
   let cancelled = false;
   (async () => {
     try {
       const user = await account.get();
       if (!cancelled) {
         setUserId(user.$id);
         setUserError('');
       }
     } catch (error) {
       setUserId('');
       setUserError('Not logged in or unable to fetch user from Appwrite.');
     } finally {
       if (!cancelled) setUserLoading(false);
     }
   })();
   return () => { cancelled = true; };
 }, []);


 useEffect(() => {
   return () => {
     if (typeof FileSystem.cacheDirectory !== 'string') return;
     if (typeof audioUri === 'string' && audioUri.startsWith(FileSystem.cacheDirectory)) {
       FileSystem.deleteAsync(audioUri, { idempotent: true }).catch(() => {});
     }
   };
 }, [audioUri]);


 // Fetch and set audio URI for ALL cards (all share the same one)
 const fetchAndSetAudioUri = useCallback(async (term: string, audioID: string | null) => {
   if (!term || !audioID || !current_learn || !userId) return;
   setAudioLoading(true);
   try {
     let fileExists = false;
     let localAudioFile = (typeof FileSystem.cacheDirectory === 'string' ? FileSystem.cacheDirectory : '') + `${audioID}.mp3`;
     try {
       await storage.getFile(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID);
       fileExists = true;
     } catch {
       fileExists = false;
     }
     if (fileExists) {
       const fileUrl = storage.getFileView(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID).toString();
       await FileSystem.deleteAsync(localAudioFile, { idempotent: true }).catch(() => {});
       const downloadedUri = await downloadToLocal(fileUrl, `${audioID}.mp3`);
       setAudioUri(downloadedUri);
     } else {
       // Generate TTS and upload (JWT-protected)
       const langInfo = GOOGLE_TTS_STANDARD_CODES[current_learn as keyof typeof GOOGLE_TTS_STANDARD_CODES]
         || { languageCode: "en-US", voice: "en-US-Neural2-D" };
       const resp = await fetchWithJwt(GOOGLE_TTS_FUNCTION_URL, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
         },
         body: JSON.stringify({
           text: term,
           langCode: langInfo.languageCode,
           voiceName: langInfo.voice,
         }),
       });
       const data = await resp.json();
       if (data.audioContent) {
         if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
         await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
         const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
         const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
         await storage.createFile(
           APPWRITE_VOCAB_AUDIO_BUCKET_ID,
           audioID,
           {
             uri: localAudioFile,
             name: `${audioID}.mp3`,
             type: 'audio/mpeg',
             size: fileSize,
           }
         );
         setAudioUri(localAudioFile);
       } else {
         throw new Error(data?.error || 'No audio content returned');
       }
     }
   } catch (err) {
     setAudioUri(null);
   } finally {
     setAudioLoading(false);
   }
 }, [current_learn, userId]);


 // Only ONE lookup: if not found, generate ALL translations at once and save
 const handleLookup = async () => {
   // Normalize word by removing punctuation for consistent lookups across all cache layers
   const normalizedWord = normalizeWordForLookup(word);
   
   // Debug logging for punctuation handling
   if (word !== normalizedWord) {
     console.log(`🔤 [DICTIONARY] Normalized "${word}" → "${normalizedWord}"`);
   }
   
   // If normalized word is empty (was only punctuation), don't lookup
   if (!normalizedWord || normalizedWord.length < 1) {
     console.log(`⚠️ [DICTIONARY] Word "${word}" normalized to empty string, skipping lookup`);
     setEntries([]);
     setAudioID(null);
     setAudioUri(null);
     setSaveStatus('error');
     setLoading(false);
     return;
   }
   
   const cacheKey = `${current_learn}-${normalizedWord}`;
  
   // Check LRU cache first to avoid redundant database calls
   if (lookupLRUCache.has(cacheKey)) {
     const cached = lookupLRUCache.get(cacheKey);
     if (cached) {
       cacheMonitor.recordHit('component');
       setEntries(cached.entries);
       setAudioID(cached.audioID);
       if (cached.entries.length > 0) {
         await fetchAndSetAudioUri(cached.entries[0].term, cached.audioID);
         // Fetch usage translations for cached entries
         await fetchUsageTranslations(cached.entries);
       }
       setSaveStatus('success');
       return;
     }
   }
  
   // Record cache miss
   cacheMonitor.recordMiss();


   const performLookup = async () => {
     activeLookups++;
     setLoading(true);
     setEntries([]);
     setAudioID(null);
     setAudioUri(null);
     setSaveStatus('idle');
     try {
       // Try Zustand dictionary store first
       const dictionaryStoreDef = useDictionaryStore.getState().getDefinition(current_learn, normalizedWord);
       if (dictionaryStoreDef) {
         cacheMonitor.recordHit('component');
         // Use dictionaryStoreDef as the definition (skip Redis/DB)
         // Ensure audio fields are used as in the normal DB/Redis path
         setEntries([dictionaryStoreDef]);
         const audioId = dictionaryStoreDef.audio || dictionaryStoreDef.audioID || null;
         setAudioID(audioId);
         if (audioId) {
           await fetchAndSetAudioUri(dictionaryStoreDef.term, audioId);
         }
         // Fetch usage translations for Zustand store entries
         await fetchUsageTranslations([dictionaryStoreDef]);
         setSaveStatus('success');
         return;
       }


       // Step 1: Check Redis cache for dictionary entries
       const cachedEntries = await dictionaryCache.get(current_learn, normalizedWord);
       let foundArr = cachedEntries;
       let newAudioID = null;
      
       if (!foundArr || foundArr.length === 0) {
         // Step 2: Check database for existing entries
         foundArr = await getDictionaryEntries({ language: current_learn, term: normalizedWord });
        
         if (foundArr && foundArr.length > 0) {
           cacheMonitor.recordHit('database');
           console.log('💾 [DB] Dictionary entries found in database, caching to Redis');
           // Cache the database results for future use
           await dictionaryCache.set(current_learn, normalizedWord, foundArr);
         }
       } else {
         cacheMonitor.recordHit('redis');
         console.log('📦 [CACHE] Dictionary entries found in Redis cache');
       }


       if (foundArr && foundArr.length > 0) {
         console.log('📦 [CACHE] Dictionary entries found in Redis cache');
         newAudioID = foundArr[0]?.audioID;
       } else {
         // Step 3: Check Redis cache for AI-generated definition
         const cachedDefinition = await smartDictionaryCache.get(current_learn, normalizedWord);
        
         if (cachedDefinition) {
           cacheMonitor.recordHit('redis');
           console.log('🤖 [CACHE] AI definition found in Redis cache');
           try {
             const geminiArr = JSON.parse(cachedDefinition);
             if (Array.isArray(geminiArr) && geminiArr.length > 0) {
               // Save cached AI definition to database
               for (const obj of geminiArr) {
                 const audioID = uuid.v4();
                 await saveTermToAppwrite({
                   audioID,
                   language: current_learn,
                   term: obj.term.toLowerCase(), // Normalize term when saving
                   partOfSpeech: obj.partOfSpeech,
                   usage: obj.usage,
                   pronunciation: obj.pronunciation,
                   translations: obj.translations,
                 });
                 if (!newAudioID) newAudioID = audioID;
                
                 // Process usage in background
                 processUsage({
                   sentence: obj.usage,
                   language: current_learn,
                   current_instruct,
                 }).catch(error => console.error('Background usage processing failed:', error));
               }
              
               // Fetch the newly saved entries and cache them
               foundArr = await getDictionaryEntries({ language: current_learn, term: normalizedWord });
               if (foundArr && foundArr.length > 0) {
                 await dictionaryCache.set(current_learn, normalizedWord, foundArr);
               }
             }
           } catch (error) {
             console.error('Failed to parse cached AI definition:', error);
           }
         }
        
         // Step 4: Generate new AI definition if still no results
         if (!foundArr || foundArr.length === 0) {
           cacheMonitor.recordAIGeneration();
           console.log('🤖 [AI] Generating new definition with Gemini');
           let geminiArr = null, output = '';
           let tries = 0, success = false;
          
           while (tries < 3 && !success) {
             tries++;
             try {
               const prompt = buildPrompt(current_learn, normalizedWord);
               const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify({ prompt }),
               });
               const data = await response.json();
               output = data.reply || data.answer || 'No answer received';
               const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
               geminiArr = JSON.parse(cleaned);
              
               if (Array.isArray(geminiArr) && geminiArr.length > 0) {
                 success = true;
                
                 // Cache the AI response immediately
                 await smartDictionaryCache.set(current_learn, normalizedWord, cleaned);
                 console.log('📦 [CACHE] AI definition cached to Redis');
                 break;
               }
             } catch (error) {
               console.error(`AI generation attempt ${tries} failed:`, error);
             }
           }
          
           if (!success || !geminiArr) {
             throw new Error('Gemini output invalid after 3 tries.');
           }
          
           // Save AI-generated entries to database
           for (const obj of geminiArr) {
             const audioID = uuid.v4();
             await saveTermToAppwrite({
               audioID,
               language: current_learn,
               term: obj.term.toLowerCase(), // Normalize term when saving
               partOfSpeech: obj.partOfSpeech,
               usage: obj.usage,
               pronunciation: obj.pronunciation,
               translations: obj.translations,
             });
             if (!newAudioID) newAudioID = audioID;
            
             // Process usage in background
             processUsage({
               sentence: obj.usage,
               language: current_learn,
               current_instruct,
             }).catch(error => console.error('Background usage processing failed:', error));
           }
          
           // Fetch the newly saved entries and cache them
           foundArr = await getDictionaryEntries({ language: current_learn, term: normalizedWord });
           if (foundArr && foundArr.length > 0) {
             await dictionaryCache.set(current_learn, normalizedWord, foundArr);
             console.log('📦 [CACHE] New dictionary entries cached to Redis');
           }
         }
       }
       setEntries(foundArr);
       setAudioID(newAudioID);
       if (foundArr.length > 0) {
         await fetchAndSetAudioUri(foundArr[0].term, newAudioID);
         // Fetch usage translations for all entries
         await fetchUsageTranslations(foundArr);
       }
      
       // Cache the result in LRU cache to avoid future database calls for the same word
       lookupLRUCache.set(cacheKey, { entries: foundArr, audioID: newAudioID });
       console.log(`📦 [CACHE] Cached to component LRU: ${cacheKey} | ${lookupLRUCache.getStats().usage}`);
      
       setSaveStatus('success');
             } catch (err: any) {
         cacheMonitor.recordError();
         console.error('🚨 [ERROR] Dictionary lookup failed:', err);
         setEntries([]);
         setAudioID(null);
         setAudioUri(null);
         setSaveStatus('error');
       } finally {
       setLoading(false);
       activeLookups--;
      
       // Process next item in queue
       if (lookupQueue.length > 0 && activeLookups < MAX_CONCURRENT_LOOKUPS) {
         const nextLookup = lookupQueue.shift();
         if (nextLookup) nextLookup();
       }
     }
   };


   // Queue system to limit concurrent lookups
   if (activeLookups < MAX_CONCURRENT_LOOKUPS) {
     performLookup();
   } else {
     lookupQueue.push(performLookup);
   }
 };


 // Play/replay audio for all cards (shared uri)
 const handleReplayAudio = useCallback(() => {
   if (!entries.length || !audioID) return;
   fetchAndSetAudioUri(entries[0].term, audioID);
 }, [entries, audioID, fetchAndSetAudioUri]);


 // Modal open triggers lookup
 useEffect(() => {
   if (modalVisible) {
     handleLookup();
   }
   // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [modalVisible]);


 // Debug function to log cache performance (dev only) - reduced frequency
 const logCacheStats = () => {
   if (__DEV__) {
     const stats = cacheMonitor.getStats();
     const componentStats = lookupLRUCache.getStats();
     
     // Only log if there's meaningful activity (hits > 0) to reduce spam
     if (stats.hits > 0 || stats.misses > 0) {
       console.log('📊 [DICTIONARY CACHE]', {
         hitRate: `${stats.hitRate}%`,
         hits: stats.hits,
         misses: stats.misses,
         componentCache: `${componentStats.usage}`,
         uptime: `${Math.round(stats.uptimeSeconds / 60)}min`
       });
     }
   }
 };


 // Log stats periodically in dev mode - reduced frequency to prevent spam
 useEffect(() => {
   if (__DEV__) {
     const interval = setInterval(logCacheStats, 120000); // Every 2 minutes instead of 30 seconds
     return () => clearInterval(interval);
   }
 }, []);


 // Helper function to get translation from array format
 const getTranslationForLanguage = (translationsArray: string[], language: string): string => {
   return getTranslationFromArray(translationsArray, language) || 'No translation available';
 };


 // Helper function to get all translations as object
 const getAllTranslations = (translationsArray: string[]): Record<string, { definition: string }> => {
   return arrayToTranslations(translationsArray);
 };

 // Function to fetch usage translations for all entries
 const fetchUsageTranslations = async (entries: any[]) => {
   if (!current_instruct) return;
   
   const translations: { [key: string]: string } = {};
   
   for (const entry of entries) {
     if (entry.usage) {
       try {
         const usageData = await getUsageEntry({ language: current_learn, sentence: entry.usage });
         if (usageData && usageData.translations) {
           // Handle both array and object format
           let translationText = '';
           
           if (Array.isArray(usageData.translations)) {
             // Array format - convert to object first
             const translationsObj = arrayToTranslations(usageData.translations);
             translationText = translationsObj[current_instruct]?.definition || '';
           } else if (typeof usageData.translations === 'object') {
             // Already an object
             translationText = usageData.translations[current_instruct] || '';
           } else if (typeof usageData.translations === 'string') {
             // Legacy JSON string format
             const parsed = JSON.parse(usageData.translations);
             translationText = parsed[current_instruct] || '';
           }
           
           if (translationText) {
             translations[entry.usage] = translationText;
           }
         }
       } catch (error) {
         console.error(`Failed to fetch usage translation for: ${entry.usage}`, error);
       }
     }
   }
   
   setUsageTranslations(prev => ({ ...prev, ...translations }));
 };


 // DictionaryCard: decodes translations object
 const DictionaryCard = ({ entry, isMaster, onMasterClick }: { entry: any; isMaster: boolean; onMasterClick: () => void }) => {
   const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
   const status = useAudioPlayerStatus(player);


   const handleMasterClick = async () => {
     onMasterClick();
   };


   return (
     <View className="rounded-2xl bg-white mb-6 border-2 border-gray-200">
       <View className="flex-row items-center px-5 pt-5">
         <TouchableOpacity
           className="mr-4"
           style={undefined}
           onPress={() => {
             if (audioUri && status?.isLoaded) {
               player.seekTo(0).then(() => player.play());
             } else {
               handleReplayAudio();
             }
           }}
           disabled={audioLoading}
         >
           <Ionicons name="volume-high-outline" size={28} color={status?.playing ? '#000' : '#444'} />
         </TouchableOpacity>
         <View className="flex-1 flex-row items-center">
           <Text className="text-2xl font-semibold text-gray-800 mr-2" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize }}>{entry.term}</Text>
           {entry.partOfSpeech && (
             <Text className="text-lg text-gray-500 font-medium" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize: fontSize ? fontSize * 0.8 : undefined }}>[
               {PART_OF_SPEECH_MAP[entry.partOfSpeech]?.[current_instruct] || PART_OF_SPEECH_MAP[entry.partOfSpeech]?.en || entry.partOfSpeech}
             ]</Text>
           )}
         </View>
         <View className="flex-row items-center ml-4">
           <TouchableOpacity onPress={handleMasterClick}>
             <Image
               source={isMaster ? require('@/assets/icons/master.png') : require('@/assets/icons/not-master.png')}
               style={{ width: 28, height: 28, tintColor: isMaster ? '#1FB988' : undefined }}
               resizeMode="contain"
             />
           </TouchableOpacity>
         </View>
       </View>
       <View className="flex-col justify-start">
         {entry.pronunciation && (
           <Text className="text-sm font-semibold text-[#858389] px-[62px]" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize }}>{entry.pronunciation}</Text>
         )}
         <View className="border-t border-gray-300 my-2" />
       </View>
       <View className="px-5 pb-5 pt-2">
         {entry.category && (
           <Text className="text-base mb-1" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize }}><Text className="font-bold">Category: </Text>{entry.category}</Text>
         )}
         <Text className="text-base mb-1" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize, lineHeight: fontSize && lineSpacing ? fontSize * lineSpacing : undefined }}><Text className="font-bold">Definition: </Text>
           {getTranslationForLanguage(entry.translations, current_instruct)}
         </Text>
         {entry.usage && (
           <Text className="text-base mb-1" style={{ fontFamily: fontFamily === 'System' ? undefined : fontFamily, fontSize, lineHeight: fontSize && lineSpacing ? fontSize * lineSpacing : undefined }}>
             <Text className="font-bold">Usage: </Text>
             {entry.usage}
             {usageTranslations[entry.usage] && (
               <Text className="text-gray-600"> ({usageTranslations[entry.usage]})</Text>
             )}
           </Text>
         )}
       </View>
     </View>
   );
 };


 // Handle master click for a specific entry
 const handleMasterClick = async (entry: any) => {
   try {
     // Show immediate visual feedback
     setMasterStates(prev => ({ ...prev, [entry.term]: true }));
    
     // Delete the word from tracking database
     await deleteTokenFromDatabase(userId, current_learn, entry.term);
     console.log(`Word "${entry.term}" marked as mastered and removed from tracking`);
    
     // Notify parent component that token was deleted
     onTokenDeleted?.();
    
     // Close the modal after a longer delay to show the green icon
     setTimeout(() => {
       setModalVisible(false);
       // Reset the master state after modal closes
       setMasterStates(prev => ({ ...prev, [entry.term]: false }));
     }, 1000);
   } catch (error) {
     console.error('Failed to delete token from database:', error);
     // Reset the visual state if there was an error
     setMasterStates(prev => ({ ...prev, [entry.term]: false }));
   }
 };


 return (
   <>
     {!hideClickableText && (
     <TouchableOpacity onPress={() => setModalVisible(true)}>
       <Text
         style={{
           color: modalVisible ? '#6366f1' : '#222',
           textDecorationLine: modalVisible ? 'underline' : 'none',
           fontSize: fontSize ?? 17,
           fontFamily: fontFamily === 'System' ? undefined : fontFamily,
           lineHeight: fontSize && lineSpacing ? fontSize * lineSpacing : undefined,
         }}
       >
         {word}
       </Text>
     </TouchableOpacity>
     )}
     <Modal
       visible={modalVisible}
       animationType="slide"
       transparent={true}
       onRequestClose={() => setModalVisible(false)}
     >
       <View style={{
         position: 'absolute',
         top: 0,
         left: 0,
         right: 0,
         bottom: 0,
         width: '100%',
         height: '100%',
         backgroundColor: 'rgba(0,0,0,0.3)',
         justifyContent: 'center',
         alignItems: 'center',
       }}>
         <View className="bg-white rounded-2xl w-11/12 max-w-xl p-4 shadow-lg">
           <TouchableOpacity className="absolute right-4 top-4 z-10" onPress={() => setModalVisible(false)}>
             <Ionicons name="close" size={28} color="#222" />
           </TouchableOpacity>
           <ScrollView className="pt-6 mt-6" contentContainerStyle={{ paddingBottom: 16 }}>
             {loading || userLoading ? (
               <View className="items-center justify-center py-10">
                 <ActivityIndicator size="large" color="#6366f1" />
                 <Text className="mt-4 text-[#393B3C]">Retrieving definition...</Text>
               </View>
             ) : userError ? (
               <Text className="text-red-500">{userError}</Text>
             ) : entries.length > 0 ? (
               entries.map((entry, idx) => (
                 <DictionaryCard key={idx} entry={entry} isMaster={masterStates[entry.term] || false} onMasterClick={() => handleMasterClick(entry)} />
               ))
             ) : (
               <Text className="text-gray-500">No entry found.</Text>
             )}
           </ScrollView>
         </View>
       </View>
     </Modal>
   </>
 );
});


export default SmartDictionary;
export type { SmartDictionaryRef };



