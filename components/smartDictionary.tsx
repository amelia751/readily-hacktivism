// import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
// import { PART_OF_SPEECH_MAP } from '@/constants/partOfSpeech';
// import {
//     account,
//     APPWRITE_VOCAB_AUDIO_BUCKET_ID,
//     getDictionaryEntries,
//     saveTermToAppwrite,
//     storage,
//     updateTermDefinition,
// } from '@/lib/appwrite';
// import { Course, fetchCourse } from '@/lib/queries';
// import { processSentence } from '@/utils/sentenceProcessor';
// import { Ionicons } from '@expo/vector-icons';
// import { useQuery } from '@tanstack/react-query';
// import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
// import * as FileSystem from 'expo-file-system';
// import React, { useCallback, useEffect, useState } from 'react';
// import { ActivityIndicator, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
// import uuid from 'react-native-uuid';

// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const GEMINI_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/geminiAI`;
// const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '')
//     .replace(/^```\s*/i, '')
//     .replace(/```$/i, '')
//     .trim();
// }

// function buildPrompt(current_learn: string, text: string, current_instruct: string) {
//   return `You are a multilingual language teacher.

// Some words have multiple meanings, usages, or grammatical roles.
// For the term "${text}" in the ${current_learn} language:

// - If the term has only one major meaning/usage/role, output a single object (still in an array).
// - If the term has more than one major meaning/usage/role (for example, noun/verb/adjective, or clearly distinct senses), output a separate object for each in a JSON array.

// When categorizing the part of speech, always use the English term for the part of speech. Possible part of speech categories include (but are not limited to):
//   - noun
//   - verb
//   - adjective
//   - adverb
//   - pronoun
//   - preposition
//   - conjunction
//   - interjection
//   - determiner
//   - article
//   - auxiliary verb
//   - modal verb
//   - participle
//   - gerund
//   - infinitive
//   - numeral
//   - classifier
//   - particle
//   - proper noun
//   - phrasal verb
//   - idiom
//   - expression
//   - collocation
//   - contraction
//   - prefix
//   - suffix
//   - root
//   - clause
//   - sentence
//   - phrase
//   - abbreviation
//   - acronym
//   - exclamation
//   - quantifier
//   - possessive
//   - comparative
//   - superlative
//   - other (if none of the above)

// For each object, include:
//    - "category" ("word", "idiom", "grammar", etc.)
//    - "term" (the main word in ${current_learn})
//    - "partOfSpeech" (for "word" category, always in English, chosen from the list above)
//    - "pronunciation": For zh-CN, use pinyin; for hi/ja/ko, use romanized; for all others, use IPA.
//    - "translations": definition of the term in ${current_instruct}
//    - "usage": a natural usage sentence in ${current_learn} for this meaning/role (no translation)

// **Return your response as a JSON array (with one or more objects as appropriate).**

// Here is a sample output for the English word "command" (noun and verb) if current_instruct is "zh-CN":

// [
//  {
//    "category": "word",
//    "term": "command",
//    "partOfSpeech": "noun",
//    "pronunciation": "kəˈmænd",
//    "translations": {
//      "zh-CN":{ "definition": "命令" },
//    },
//    "usage": "The general gave a command to the troops."
//  },
//  {
//    "category": "word",
//    "term": "command",
//    "partOfSpeech": "verb",
//    "pronunciation": "kəˈmænd",
//    "translations": {
//      "zh-CN":{ "definition": "命令" },
//    },
//    "usage": "He commands the army."
//  }
// ]

// ALWAYS include every language in translations, even if there is not a direct equivalent: use a concise descriptive definition.

// Here is the term: "${text}";
// `;
// }

// async function downloadToLocal(uri: string, fileName: string): Promise<string> {
//   if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
//   const localUri = FileSystem.cacheDirectory + fileName;
//   const { uri: downloadedUri } = await FileSystem.downloadAsync(uri, localUri);
//   return downloadedUri;
// }

// const SmartDictionary = ({ word }: { word: string }) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [entries, setEntries] = useState<any[]>([]);
//   const [audioID, setAudioID] = useState<string | null>(null);
//   const [audioUri, setAudioUri] = useState<string | null>(null);
//   const [audioLoading, setAudioLoading] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [userId, setUserId] = useState('');
//   const [userLoading, setUserLoading] = useState(true);
//   const [userError, setUserError] = useState('');
//   const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
//   const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
//   const course: Course = courseRaw || {};
//   const current_learn = course.current_learn || '';
//   const current_instruct = course.current_instruct || '';

//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const user = await account.get();
//         if (!cancelled) {
//           setUserId(user.$id);
//           setUserError('');
//         }
//       } catch (error) {
//         setUserId('');
//         setUserError('Not logged in or unable to fetch user from Appwrite.');
//       } finally {
//         if (!cancelled) setUserLoading(false);
//       }
//     })();
//     return () => { cancelled = true; };
//   }, []);

//   useEffect(() => {
//     return () => {
//       if (typeof FileSystem.cacheDirectory !== 'string') return;
//       if (typeof audioUri === 'string' && audioUri.startsWith(FileSystem.cacheDirectory)) {
//         FileSystem.deleteAsync(audioUri, { idempotent: true }).catch(() => {});
//       }
//     };
//   }, [audioUri]);

//   // Fetch and set audio URI for ALL cards (all share the same one)
//   const fetchAndSetAudioUri = useCallback(async (term: string, audioID: string | null) => {
//     if (!term || !audioID || !current_learn) return;
//     setAudioLoading(true);
//     try {
//       let fileExists = false;
//       let localAudioFile = (typeof FileSystem.cacheDirectory === 'string' ? FileSystem.cacheDirectory : '') + `${audioID}.mp3`;
//       try {
//         await storage.getFile(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID);
//         fileExists = true;
//       } catch {
//         fileExists = false;
//       }
//       if (fileExists) {
//         const fileUrl = storage.getFileView(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID).toString();
//         await FileSystem.deleteAsync(localAudioFile, { idempotent: true }).catch(() => {});
//         const downloadedUri = await downloadToLocal(fileUrl, `${audioID}.mp3`);
//         setAudioUri(downloadedUri);
//       } else {
//         // Generate TTS and upload
//         const langInfo = GOOGLE_TTS_STANDARD_CODES[current_learn as keyof typeof GOOGLE_TTS_STANDARD_CODES]
//           || { languageCode: "en-US", voice: "en-US-Wavenet-D" };
//         const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({ text: term, langCode: langInfo.languageCode, voiceName: langInfo.voice }),
//         });
//         const data = await resp.json();
//         if (data.audioContent) {
//           if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
//           await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//           const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
//           const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
//           await storage.createFile(
//             APPWRITE_VOCAB_AUDIO_BUCKET_ID,
//             audioID,
//             {
//               uri: localAudioFile,
//               name: `${audioID}.mp3`,
//               type: 'audio/mpeg',
//               size: fileSize,
//             }
//           );
//           setAudioUri(localAudioFile);
//         } else {
//           throw new Error(data?.error || 'No audio content returned');
//         }
//       }
//     } catch (err) {
//       setAudioUri(null);
//     } finally {
//       setAudioLoading(false);
//     }
//   }, [current_learn]);

//   // Handles fetching/generating definitions, saving, audio, and usage fire-and-forget
//   const handleLookup = async () => {
//     setLoading(true);
//     setEntries([]);
//     setAudioID(null);
//     setAudioUri(null);
//     setSaveStatus('idle');
//     try {
//       let foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       let newAudioID = null;
//       let isNew = false;
//       if (!foundArr || foundArr.length === 0) {
//         let geminiArr = null, output = '';
//         let tries = 0, success = false;
//         while (tries < 3 && !success) {
//           tries++;
//           try {
//             const prompt = buildPrompt(current_learn, word, current_instruct);
//             const response = await fetch(GEMINI_FUNCTION_URL, {
//               method: 'POST',
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//               },
//               body: JSON.stringify({ prompt, userId }),
//             });
//             const data = await response.json();
//             output = data.reply || data.answer || 'No answer received';
//             const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
//             geminiArr = JSON.parse(cleaned);
//             if (Array.isArray(geminiArr) && geminiArr.length > 0) {
//               success = true;
//               break;
//             }
//           } catch {}
//         }
//         if (!success || !geminiArr) throw new Error('Gemini output invalid after 3 tries.');
//         isNew = true;
//         for (const obj of geminiArr) {
//           const audioID = uuid.v4();
//           await saveTermToAppwrite({
//             audioID,
//             language: current_learn,
//             term: obj.term,
//             partOfSpeech: obj.partOfSpeech,
//             usage: obj.usage,
//             definitionAttr: current_instruct,
//             definitionValue: obj.translations?.[current_instruct]?.definition || obj.definition || '',
//             source: current_instruct,
//             pronunciation: obj.pronunciation,
//           });
//           if (!newAudioID) newAudioID = audioID;
//           processSentence({
//             sentence: obj.usage,
//             language: current_learn,
//             userId,
//             current_instruct,
//           });
//         }
//         foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       } else {
//         for (const doc of foundArr) {
//           const docDef = doc[current_instruct];
//           if (!docDef) {
//             let tries = 0, success = false, definition = '';
//             const sourceLang = doc.source || 'en';
//             const sourceDef = doc[sourceLang] || '';
//             while (tries < 3 && !success) {
//               tries++;
//               try {
//                 const prompt = `You are a multilingual language teacher. Given the term "${doc.term}" (${doc.partOfSpeech}) in ${current_learn}, the ${sourceLang} definition is "${sourceDef}". Provide a concise definition in ${current_instruct} based on this meaning. Return ONLY the definition as a string.`;
//                 const response = await fetch(GEMINI_FUNCTION_URL, {
//                   method: 'POST',
//                   headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//                   },
//                   body: JSON.stringify({ prompt, userId }),
//                 });
//                 const data = await response.json();
//                 definition = (data.reply || data.answer || '').trim();
//                 if (definition) success = true;
//               } catch {}
//             }
//             if (!success) throw new Error('Gemini failed to generate definition.');
//             await updateTermDefinition({
//               docId: doc.$id,
//               definitionAttr: current_instruct,
//               definitionValue: definition,
//             });
//           }
//           if (!newAudioID) newAudioID = doc.audioID;
//         }
//         foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       }
//       setEntries(foundArr);
//       setAudioID(newAudioID);
//       if (foundArr.length > 0) {
//         await fetchAndSetAudioUri(foundArr[0].term, newAudioID);
//       }
//       setSaveStatus('success');
//     } catch (err: any) {
//       setEntries([]);
//       setAudioID(null);
//       setAudioUri(null);
//       setSaveStatus('error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Play/replay audio for all cards (shared uri)
//   const handleReplayAudio = useCallback(() => {
//     if (!entries.length || !audioID) return;
//     fetchAndSetAudioUri(entries[0].term, audioID);
//   }, [entries, audioID, fetchAndSetAudioUri]);

//   // Modal open triggers lookup
//   useEffect(() => {
//     if (modalVisible) {
//       handleLookup();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [modalVisible]);

//   // Card UI (reuse your latest DictionaryCard logic here)
//   const DictionaryCard = ({ entry }: { entry: any }) => {
//     const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
//     const status = useAudioPlayerStatus(player);
//     const [isFavorite, setIsFavorite] = useState(false);
//     const [isMaster, setIsMaster] = useState(false);
//     return (
//       <View className="rounded-2xl bg-white mb-6 border-2 border-gray-200">
//         <View className="flex-row items-center px-5 pt-5">
//           <TouchableOpacity
//             className="mr-4"
//             style={status?.playing ? { backgroundColor: '#ECF2FF', borderRadius: 9999, padding: 3 } : undefined}
//             onPress={() => {
//               if (audioUri && status?.isLoaded) {
//                 player.seekTo(0).then(() => player.play());
//               } else {
//                 handleReplayAudio();
//               }
//             }}
//             disabled={audioLoading}
//           >
//             <Ionicons name="volume-high-outline" size={28} color="#444" />
//           </TouchableOpacity>
//           <View className="flex-1 flex-row items-center">
//             <Text className="text-2xl font-semibold text-gray-800 mr-2">{entry.term}</Text>
//             {entry.partOfSpeech && (
//               <Text className="text-lg text-gray-500 font-medium">[
//                 {PART_OF_SPEECH_MAP[entry.partOfSpeech]?.[current_instruct] || PART_OF_SPEECH_MAP[entry.partOfSpeech]?.en || entry.partOfSpeech}
//               ]</Text>
//             )}
//           </View>
//           <View className="flex-row items-center space-x-3 ml-4">
//             <TouchableOpacity onPress={() => setIsFavorite(f => !f)}>
//               <Image
//                 source={isFavorite ? require('@/assets/icons/favorite.png') : require('@/assets/icons/not-favorite.png')}
//                 style={{ width: 28, height: 28 }}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => setIsMaster(m => !m)}>
//               <Image
//                 source={isMaster ? require('@/assets/icons/master.png') : require('@/assets/icons/not-master.png')}
//                 style={{ width: 28, height: 28, tintColor: isMaster ? '#1FB988' : undefined }}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>
//         </View>
//         <View className="flex-col justify-start">
//           {entry.pronunciation && (
//             <Text className="text-sm font-semibold text-[#858389] px-[62px]">{entry.pronunciation}</Text>
//           )}
//           <View className="border-t border-gray-300 my-2" />
//         </View>
//         <View className="px-5 pb-5 pt-2">
//           {entry.category && (
//             <Text className="text-base mb-1"><Text className="font-bold">Category: </Text>{entry.category}</Text>
//           )}
//           <Text className="text-base mb-1"><Text className="font-bold">Definition: </Text>{entry[current_instruct] || ''}</Text>
//           {entry.usage && (
//             <Text className="text-base mb-1"><Text className="font-bold">Usage: </Text>{entry.usage}</Text>
//           )}
//           {entry.otherForms && (
//             <Text className="text-base mb-1"><Text className="font-bold">Other Forms: </Text>{entry.otherForms}</Text>
//           )}
//         </View>
//       </View>
//     );
//   };

//   return (
//     <>
//       <TouchableOpacity onPress={() => setModalVisible(true)}>
//         <Text className="text-indigo-600 underline text-2xl font-semibold">{word}</Text>
//       </TouchableOpacity>
//       <Modal
//         visible={modalVisible}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <View className="flex-1 justify-center items-center bg-black/30">
//           <View className="bg-white rounded-2xl w-11/12 max-w-xl p-4 shadow-lg">
//             <TouchableOpacity className="absolute right-4 top-4 z-10" onPress={() => setModalVisible(false)}>
//               <Ionicons name="close" size={28} color="#222" />
//             </TouchableOpacity>
//             <ScrollView className="pt-6 mt-6" contentContainerStyle={{ paddingBottom: 16 }}>
//               {loading || userLoading ? (
//                 <View className="items-center justify-center py-10">
//                   <ActivityIndicator size="large" color="#6366f1" />
//                   <Text className="mt-4 text-[#393B3C]">Retrieving definition...</Text>
//                 </View>
//               ) : userError ? (
//                 <Text className="text-red-500">{userError}</Text>
//               ) : entries.length > 0 ? (
//                 entries.map((entry, idx) => (
//                   <DictionaryCard key={idx} entry={entry} />
//                 ))
//               ) : (
//                 <Text className="text-gray-500">No entry found.</Text>
//               )}
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>
//     </>
//   );
// };

// export default SmartDictionary;




// import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
// import { PART_OF_SPEECH_MAP } from '@/constants/partOfSpeech';
// import {
//   account,
//   APPWRITE_VOCAB_AUDIO_BUCKET_ID,
//   getDictionaryEntries,
//   saveTermToAppwrite,
//   storage,
//   updateTermDefinition,
// } from '@/lib/appwrite';
// import { Course, fetchCourse } from '@/lib/queries';
// import { processSentence } from '@/utils/sentenceProcessor';
// import { Ionicons } from '@expo/vector-icons';
// import { useQuery } from '@tanstack/react-query';
// import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
// import * as FileSystem from 'expo-file-system';
// import React, { useCallback, useEffect, useState } from 'react';
// import { ActivityIndicator, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
// import uuid from 'react-native-uuid';

// const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
// const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
// const GEMINI_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/geminiAI`;
// const GOOGLE_TTS_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/googleTTS`;

// function stripCodeFences(str: string) {
//   return str.replace(/^```json\s*/i, '')
//     .replace(/^```\s*/i, '')
//     .replace(/```$/i, '')
//     .trim();
// }

// function buildPrompt(current_learn: string, text: string, current_instruct: string) {
//   return `You are a multilingual language teacher.

// Some words have multiple meanings, usages, or grammatical roles.
// For the term "${text}" in the ${current_learn} language:

// - If the term has only one major meaning/usage/role, output a single object (still in an array).
// - If the term has more than one major meaning/usage/role (for example, noun/verb/adjective, or clearly distinct senses), output a separate object for each in a JSON array.

// When categorizing the part of speech, always use the English term for the part of speech. Possible part of speech categories include (but are not limited to):
//   - noun
//   - verb
//   - adjective
//   - adverb
//   - pronoun
//   - preposition
//   - conjunction
//   - interjection
//   - determiner
//   - article
//   - auxiliary verb
//   - modal verb
//   - participle
//   - gerund
//   - infinitive
//   - numeral
//   - classifier
//   - particle
//   - proper noun
//   - phrasal verb
//   - idiom
//   - expression
//   - collocation
//   - contraction
//   - prefix
//   - suffix
//   - root
//   - clause
//   - sentence
//   - phrase
//   - abbreviation
//   - acronym
//   - exclamation
//   - quantifier
//   - possessive
//   - comparative
//   - superlative
//   - other (if none of the above)

// For each object, include:
//    - "category" ("word", "idiom", "grammar", etc.)
//    - "term" (the main word in ${current_learn})
//    - "partOfSpeech" (for "word" category, always in English, chosen from the list above)
//    - "pronunciation": For zh-CN, use pinyin; for hi/ja/ko, use romanized; for all others, use IPA.
//    - "translations": definition of the term in ${current_instruct}
//    - "usage": a natural usage sentence in ${current_learn} for this meaning/role (no translation)

// **Return your response as a JSON array (with one or more objects as appropriate).**

// Here is a sample output for the English word "command" (noun and verb) if current_instruct is "zh-CN":

// [
//  {
//    "category": "word",
//    "term": "command",
//    "partOfSpeech": "noun",
//    "pronunciation": "kəˈmænd",
//    "translations": {
//      "zh-CN":{ "definition": "命令" },
//    },
//    "usage": "The general gave a command to the troops."
//  },
//  {
//    "category": "word",
//    "term": "command",
//    "partOfSpeech": "verb",
//    "pronunciation": "kəˈmænd",
//    "translations": {
//      "zh-CN":{ "definition": "命令" },
//    },
//    "usage": "He commands the army."
//  }
// ]

// ALWAYS include every language in translations, even if there is not a direct equivalent: use a concise descriptive definition.

// Here is the term: "${text}";
// `;
// }

// async function downloadToLocal(uri: string, fileName: string): Promise<string> {
//   if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
//   const localUri = FileSystem.cacheDirectory + fileName;
//   const { uri: downloadedUri } = await FileSystem.downloadAsync(uri, localUri);
//   return downloadedUri;
// }

// const SmartDictionary = ({ word }: { word: string }) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [entries, setEntries] = useState<any[]>([]);
//   const [audioID, setAudioID] = useState<string | null>(null);
//   const [audioUri, setAudioUri] = useState<string | null>(null);
//   const [audioLoading, setAudioLoading] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [userId, setUserId] = useState('');
//   const [userLoading, setUserLoading] = useState(true);
//   const [userError, setUserError] = useState('');
//   const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
//   const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
//   const course: Course = courseRaw || {};
//   const current_learn = course.current_learn || '';
//   const current_instruct = course.current_instruct || '';

//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       try {
//         const user = await account.get();
//         if (!cancelled) {
//           setUserId(user.$id);
//           setUserError('');
//         }
//       } catch (error) {
//         setUserId('');
//         setUserError('Not logged in or unable to fetch user from Appwrite.');
//       } finally {
//         if (!cancelled) setUserLoading(false);
//       }
//     })();
//     return () => { cancelled = true; };
//   }, []);

//   useEffect(() => {
//     return () => {
//       if (typeof FileSystem.cacheDirectory !== 'string') return;
//       if (typeof audioUri === 'string' && audioUri.startsWith(FileSystem.cacheDirectory)) {
//         FileSystem.deleteAsync(audioUri, { idempotent: true }).catch(() => {});
//       }
//     };
//   }, [audioUri]);

//   // Fetch and set audio URI for ALL cards (all share the same one)
//   const fetchAndSetAudioUri = useCallback(async (term: string, audioID: string | null) => {
//     if (!term || !audioID || !current_learn || !userId) return;
//     setAudioLoading(true);
//     try {
//       let fileExists = false;
//       let localAudioFile = (typeof FileSystem.cacheDirectory === 'string' ? FileSystem.cacheDirectory : '') + `${audioID}.mp3`;
//       try {
//         await storage.getFile(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID);
//         fileExists = true;
//       } catch {
//         fileExists = false;
//       }
//       if (fileExists) {
//         const fileUrl = storage.getFileView(APPWRITE_VOCAB_AUDIO_BUCKET_ID, audioID).toString();
//         await FileSystem.deleteAsync(localAudioFile, { idempotent: true }).catch(() => {});
//         const downloadedUri = await downloadToLocal(fileUrl, `${audioID}.mp3`);
//         setAudioUri(downloadedUri);
//       } else {
//         // Generate TTS and upload (send userId)
//         const langInfo = GOOGLE_TTS_STANDARD_CODES[current_learn as keyof typeof GOOGLE_TTS_STANDARD_CODES]
//           || { languageCode: "en-US", voice: "en-US-Wavenet-D" };
//         const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
//           method: 'POST',
//           headers: {
//             'Content-Type': 'application/json',
//             'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//           },
//           body: JSON.stringify({
//             text: term,
//             langCode: langInfo.languageCode,
//             voiceName: langInfo.voice,
//             userId, // Pass userId here!
//           }),
//         });
//         const data = await resp.json();
//         if (data.audioContent) {
//           if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
//           await FileSystem.writeAsStringAsync(localAudioFile, data.audioContent, { encoding: FileSystem.EncodingType.Base64 });
//           const info = await FileSystem.getInfoAsync(localAudioFile, { size: true });
//           const fileSize = (info && 'size' in info && typeof info.size === 'number') ? info.size : 0;
//           await storage.createFile(
//             APPWRITE_VOCAB_AUDIO_BUCKET_ID,
//             audioID,
//             {
//               uri: localAudioFile,
//               name: `${audioID}.mp3`,
//               type: 'audio/mpeg',
//               size: fileSize,
//             }
//           );
//           setAudioUri(localAudioFile);
//         } else {
//           throw new Error(data?.error || 'No audio content returned');
//         }
//       }
//     } catch (err) {
//       setAudioUri(null);
//     } finally {
//       setAudioLoading(false);
//     }
//   }, [current_learn, userId]);

//   // Handles fetching/generating definitions, saving, audio, and usage fire-and-forget
//   const handleLookup = async () => {
//     setLoading(true);
//     setEntries([]);
//     setAudioID(null);
//     setAudioUri(null);
//     setSaveStatus('idle');
//     try {
//       let foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       let newAudioID = null;
//       let isNew = false;
//       if (!foundArr || foundArr.length === 0) {
//         let geminiArr = null, output = '';
//         let tries = 0, success = false;
//         while (tries < 3 && !success) {
//           tries++;
//           try {
//             const prompt = buildPrompt(current_learn, word, current_instruct);
//             const response = await fetch(GEMINI_FUNCTION_URL, {
//               method: 'POST',
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//               },
//               body: JSON.stringify({ prompt, userId }),
//             });
//             const data = await response.json();
//             output = data.reply || data.answer || 'No answer received';
//             const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
//             geminiArr = JSON.parse(cleaned);
//             if (Array.isArray(geminiArr) && geminiArr.length > 0) {
//               success = true;
//               break;
//             }
//           } catch {}
//         }
//         if (!success || !geminiArr) throw new Error('Gemini output invalid after 3 tries.');
//         isNew = true;
//         for (const obj of geminiArr) {
//           const audioID = uuid.v4();
//           await saveTermToAppwrite({
//             audioID,
//             language: current_learn,
//             term: obj.term,
//             partOfSpeech: obj.partOfSpeech,
//             usage: obj.usage,
//             definitionAttr: current_instruct,
//             definitionValue: obj.translations?.[current_instruct]?.definition || obj.definition || '',
//             source: current_instruct,
//             pronunciation: obj.pronunciation,
//           });
//           if (!newAudioID) newAudioID = audioID;
//           processSentence({
//             sentence: obj.usage,
//             language: current_learn,
//             userId,
//             current_instruct,
//           });
//         }
//         foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       } else {
//         for (const doc of foundArr) {
//           const docDef = doc[current_instruct];
//           if (!docDef) {
//             let tries = 0, success = false, definition = '';
//             const sourceLang = doc.source || 'en';
//             const sourceDef = doc[sourceLang] || '';
//             while (tries < 3 && !success) {
//               tries++;
//               try {
//                 const prompt = `You are a multilingual language teacher. Given the term "${doc.term}" (${doc.partOfSpeech}) in ${current_learn}, the ${sourceLang} definition is "${sourceDef}". Provide a concise definition in ${current_instruct} based on this meaning. Return ONLY the definition as a string.`;
//                 const response = await fetch(GEMINI_FUNCTION_URL, {
//                   method: 'POST',
//                   headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
//                   },
//                   body: JSON.stringify({ prompt, userId }),
//                 });
//                 const data = await response.json();
//                 definition = (data.reply || data.answer || '').trim();
//                 if (definition) success = true;
//               } catch {}
//             }
//             if (!success) throw new Error('Gemini failed to generate definition.');
//             await updateTermDefinition({
//               docId: doc.$id,
//               definitionAttr: current_instruct,
//               definitionValue: definition,
//             });
//           }
//           if (!newAudioID) newAudioID = doc.audioID;
//         }
//         foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
//       }
//       setEntries(foundArr);
//       setAudioID(newAudioID);
//       if (foundArr.length > 0) {
//         await fetchAndSetAudioUri(foundArr[0].term, newAudioID);
//       }
//       setSaveStatus('success');
//     } catch (err: any) {
//       setEntries([]);
//       setAudioID(null);
//       setAudioUri(null);
//       setSaveStatus('error');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Play/replay audio for all cards (shared uri)
//   const handleReplayAudio = useCallback(() => {
//     if (!entries.length || !audioID) return;
//     fetchAndSetAudioUri(entries[0].term, audioID);
//   }, [entries, audioID, fetchAndSetAudioUri]);

//   // Modal open triggers lookup
//   useEffect(() => {
//     if (modalVisible) {
//       handleLookup();
//     }
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [modalVisible]);

//   // Card UI (reuse your latest DictionaryCard logic here)
//   const DictionaryCard = ({ entry }: { entry: any }) => {
//     const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
//     const status = useAudioPlayerStatus(player);
//     const [isFavorite, setIsFavorite] = useState(false);
//     const [isMaster, setIsMaster] = useState(false);
//     return (
//       <View className="rounded-2xl bg-white mb-6 border-2 border-gray-200">
//         <View className="flex-row items-center px-5 pt-5">
//           <TouchableOpacity
//             className="mr-4"
//             style={status?.playing ? { backgroundColor: '#ECF2FF', borderRadius: 9999, padding: 3 } : undefined}
//             onPress={() => {
//               if (audioUri && status?.isLoaded) {
//                 player.seekTo(0).then(() => player.play());
//               } else {
//                 handleReplayAudio();
//               }
//             }}
//             disabled={audioLoading}
//           >
//             <Ionicons name="volume-high-outline" size={28} color="#444" />
//           </TouchableOpacity>
//           <View className="flex-1 flex-row items-center">
//             <Text className="text-2xl font-semibold text-gray-800 mr-2">{entry.term}</Text>
//             {entry.partOfSpeech && (
//               <Text className="text-lg text-gray-500 font-medium">[
//                 {PART_OF_SPEECH_MAP[entry.partOfSpeech]?.[current_instruct] || PART_OF_SPEECH_MAP[entry.partOfSpeech]?.en || entry.partOfSpeech}
//               ]</Text>
//             )}
//           </View>
//           <View className="flex-row items-center space-x-3 ml-4">
//             <TouchableOpacity onPress={() => setIsFavorite(f => !f)}>
//               <Image
//                 source={isFavorite ? require('@/assets/icons/favorite.png') : require('@/assets/icons/not-favorite.png')}
//                 style={{ width: 28, height: 28 }}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => setIsMaster(m => !m)}>
//               <Image
//                 source={isMaster ? require('@/assets/icons/master.png') : require('@/assets/icons/not-master.png')}
//                 style={{ width: 28, height: 28, tintColor: isMaster ? '#1FB988' : undefined }}
//                 resizeMode="contain"
//               />
//             </TouchableOpacity>
//           </View>
//         </View>
//         <View className="flex-col justify-start">
//           {entry.pronunciation && (
//             <Text className="text-sm font-semibold text-[#858389] px-[62px]">{entry.pronunciation}</Text>
//           )}
//           <View className="border-t border-gray-300 my-2" />
//         </View>
//         <View className="px-5 pb-5 pt-2">
//           {entry.category && (
//             <Text className="text-base mb-1"><Text className="font-bold">Category: </Text>{entry.category}</Text>
//           )}
//           <Text className="text-base mb-1"><Text className="font-bold">Definition: </Text>{entry[current_instruct] || ''}</Text>
//           {entry.usage && (
//             <Text className="text-base mb-1"><Text className="font-bold">Usage: </Text>{entry.usage}</Text>
//           )}
//           {entry.otherForms && (
//             <Text className="text-base mb-1"><Text className="font-bold">Other Forms: </Text>{entry.otherForms}</Text>
//           )}
//         </View>
//       </View>
//     );
//   };

//   return (
//     <>
//       <TouchableOpacity onPress={() => setModalVisible(true)}>
//         <Text className="text-indigo-600 underline text-2xl font-semibold">{word}</Text>
//       </TouchableOpacity>
//       <Modal
//         visible={modalVisible}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <View className="flex-1 justify-center items-center bg-black/30">
//           <View className="bg-white rounded-2xl w-11/12 max-w-xl p-4 shadow-lg">
//             <TouchableOpacity className="absolute right-4 top-4 z-10" onPress={() => setModalVisible(false)}>
//               <Ionicons name="close" size={28} color="#222" />
//             </TouchableOpacity>
//             <ScrollView className="pt-6 mt-6" contentContainerStyle={{ paddingBottom: 16 }}>
//               {loading || userLoading ? (
//                 <View className="items-center justify-center py-10">
//                   <ActivityIndicator size="large" color="#6366f1" />
//                   <Text className="mt-4 text-[#393B3C]">Retrieving definition...</Text>
//                 </View>
//               ) : userError ? (
//                 <Text className="text-red-500">{userError}</Text>
//               ) : entries.length > 0 ? (
//                 entries.map((entry, idx) => (
//                   <DictionaryCard key={idx} entry={entry} />
//                 ))
//               ) : (
//                 <Text className="text-gray-500">No entry found.</Text>
//               )}
//             </ScrollView>
//           </View>
//         </View>
//       </Modal>
//     </>
//   );
// };

// export default SmartDictionary;




import { GOOGLE_TTS_STANDARD_CODES } from '@/constants/googleTTSStandardCodes';
import { PART_OF_SPEECH_MAP } from '@/constants/partOfSpeech';
import {
  account,
  APPWRITE_VOCAB_AUDIO_BUCKET_ID,
  getDictionaryEntries,
  saveTermToAppwrite,
  storage,
  updateTermDefinition,
} from '@/lib/appwrite';
import { Course, fetchCourse } from '@/lib/queries';
import { processSentence } from '@/utils/sentenceProcessor';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import uuid from 'react-native-uuid';

const GEMINI_FUNCTION_URL = "https://readily-geminiai.deno.dev";
const GOOGLE_TTS_FUNCTION_URL = "https://readily-googletts.deno.dev";

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function buildPrompt(current_learn: string, text: string, current_instruct: string) {
  return `You are a multilingual language teacher.

Some words have multiple meanings, usages, or grammatical roles.
For the term "${text}" in the ${current_learn} language:

- If the term has only one major meaning/usage/role, output a single object (still in an array).
- If the term has more than one major meaning/usage/role (for example, noun/verb/adjective, or clearly distinct senses), output a separate object for each in a JSON array.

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
   - "translations": definition of the term in ${current_instruct}
   - "usage": a natural usage sentence in ${current_learn} for this meaning/role (no translation)

**Return your response as a JSON array (with one or more objects as appropriate).**

Here is a sample output for the English word "command" (noun and verb) if current_instruct is "zh-CN":

[
 {
   "category": "word",
   "term": "command",
   "partOfSpeech": "noun",
   "pronunciation": "kəˈmænd",
   "translations": {
     "zh-CN":{ "definition": "命令" },
   },
   "usage": "The general gave a command to the troops."
 },
 {
   "category": "word",
   "term": "command",
   "partOfSpeech": "verb",
   "pronunciation": "kəˈmænd",
   "translations": {
     "zh-CN":{ "definition": "命令" },
   },
   "usage": "He commands the army."
 }
]

ALWAYS include every language in translations, even if there is not a direct equivalent: use a concise descriptive definition.

Here is the term: "${text}";
`;
}

async function downloadToLocal(uri: string, fileName: string): Promise<string> {
  if (typeof FileSystem.cacheDirectory !== 'string') throw new Error("No cache directory available");
  const localUri = FileSystem.cacheDirectory + fileName;
  const { uri: downloadedUri } = await FileSystem.downloadAsync(uri, localUri);
  return downloadedUri;
}

const SmartDictionary = ({ word }: { word: string }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [entries, setEntries] = useState<any[]>([]);
  const [audioID, setAudioID] = useState<string | null>(null);
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { data: courseRaw } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const course: Course = courseRaw || {};
  const current_learn = course.current_learn || '';
  const current_instruct = course.current_instruct || '';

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
        // Generate TTS and upload (NO userId sent!)
        const langInfo = GOOGLE_TTS_STANDARD_CODES[current_learn as keyof typeof GOOGLE_TTS_STANDARD_CODES]
          || { languageCode: "en-US", voice: "en-US-Wavenet-D" };
        const resp = await fetch(GOOGLE_TTS_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: term,
            langCode: langInfo.languageCode,
            voiceName: langInfo.voice,
            // No userId sent!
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

  // Handles fetching/generating definitions, saving, audio, and usage fire-and-forget
  const handleLookup = async () => {
    setLoading(true);
    setEntries([]);
    setAudioID(null);
    setAudioUri(null);
    setSaveStatus('idle');
    try {
      let foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
      let newAudioID = null;
      let isNew = false;
      if (!foundArr || foundArr.length === 0) {
        let geminiArr = null, output = '';
        let tries = 0, success = false;
        while (tries < 3 && !success) {
          tries++;
          try {
            const prompt = buildPrompt(current_learn, word, current_instruct);
            const response = await fetch(GEMINI_FUNCTION_URL, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ prompt }), // No userId sent!
            });
            const data = await response.json();
            output = data.reply || data.answer || 'No answer received';
            const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
            geminiArr = JSON.parse(cleaned);
            if (Array.isArray(geminiArr) && geminiArr.length > 0) {
              success = true;
              break;
            }
          } catch {}
        }
        if (!success || !geminiArr) throw new Error('Gemini output invalid after 3 tries.');
        isNew = true;
        for (const obj of geminiArr) {
          const audioID = uuid.v4();
          await saveTermToAppwrite({
            audioID,
            language: current_learn,
            term: obj.term,
            partOfSpeech: obj.partOfSpeech,
            usage: obj.usage,
            definitionAttr: current_instruct,
            definitionValue: obj.translations?.[current_instruct]?.definition || obj.definition || '',
            source: current_instruct,
            pronunciation: obj.pronunciation,
          });
          if (!newAudioID) newAudioID = audioID;
          processSentence({
            sentence: obj.usage,
            language: current_learn,
            current_instruct,
          });
        }
        foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
      } else {
        for (const doc of foundArr) {
          const docDef = doc[current_instruct];
          if (!docDef) {
            let tries = 0, success = false, definition = '';
            const sourceLang = doc.source || 'en';
            const sourceDef = doc[sourceLang] || '';
            while (tries < 3 && !success) {
              tries++;
              try {
                const prompt = `You are a multilingual language teacher. Given the term "${doc.term}" (${doc.partOfSpeech}) in ${current_learn}, the ${sourceLang} definition is "${sourceDef}". Provide a concise definition in ${current_instruct} based on this meaning. Return ONLY the definition as a string.`;
                const response = await fetch(GEMINI_FUNCTION_URL, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ prompt }), // No userId sent!
                });
                const data = await response.json();
                definition = (data.reply || data.answer || '').trim();
                if (definition) success = true;
              } catch {}
            }
            if (!success) throw new Error('Gemini failed to generate definition.');
            await updateTermDefinition({
              docId: doc.$id,
              definitionAttr: current_instruct,
              definitionValue: definition,
            });
          }
          if (!newAudioID) newAudioID = doc.audioID;
        }
        foundArr = await getDictionaryEntries({ language: current_learn, term: word.trim() });
      }
      setEntries(foundArr);
      setAudioID(newAudioID);
      if (foundArr.length > 0) {
        await fetchAndSetAudioUri(foundArr[0].term, newAudioID);
      }
      setSaveStatus('success');
    } catch (err: any) {
      setEntries([]);
      setAudioID(null);
      setAudioUri(null);
      setSaveStatus('error');
    } finally {
      setLoading(false);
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

  // Card UI (reuse your latest DictionaryCard logic here)
  const DictionaryCard = ({ entry }: { entry: any }) => {
    const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
    const status = useAudioPlayerStatus(player);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isMaster, setIsMaster] = useState(false);
    return (
      <View className="rounded-2xl bg-white mb-6 border-2 border-gray-200">
        <View className="flex-row items-center px-5 pt-5">
          <TouchableOpacity
            className="mr-4"
            style={status?.playing ? { backgroundColor: '#ECF2FF', borderRadius: 9999, padding: 3 } : undefined}
            onPress={() => {
              if (audioUri && status?.isLoaded) {
                player.seekTo(0).then(() => player.play());
              } else {
                handleReplayAudio();
              }
            }}
            disabled={audioLoading}
          >
            <Ionicons name="volume-high-outline" size={28} color="#444" />
          </TouchableOpacity>
          <View className="flex-1 flex-row items-center">
            <Text className="text-2xl font-semibold text-gray-800 mr-2">{entry.term}</Text>
            {entry.partOfSpeech && (
              <Text className="text-lg text-gray-500 font-medium">[
                {PART_OF_SPEECH_MAP[entry.partOfSpeech]?.[current_instruct] || PART_OF_SPEECH_MAP[entry.partOfSpeech]?.en || entry.partOfSpeech}
              ]</Text>
            )}
          </View>
          <View className="flex-row items-center space-x-3 ml-4">
            <TouchableOpacity onPress={() => setIsFavorite(f => !f)}>
              <Image
                source={isFavorite ? require('@/assets/icons/favorite.png') : require('@/assets/icons/not-favorite.png')}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsMaster(m => !m)}>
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
            <Text className="text-sm font-semibold text-[#858389] px-[62px]">{entry.pronunciation}</Text>
          )}
          <View className="border-t border-gray-300 my-2" />
        </View>
        <View className="px-5 pb-5 pt-2">
          {entry.category && (
            <Text className="text-base mb-1"><Text className="font-bold">Category: </Text>{entry.category}</Text>
          )}
          <Text className="text-base mb-1"><Text className="font-bold">Definition: </Text>{entry[current_instruct] || ''}</Text>
          {entry.usage && (
            <Text className="text-base mb-1"><Text className="font-bold">Usage: </Text>{entry.usage}</Text>
          )}
          {entry.otherForms && (
            <Text className="text-base mb-1"><Text className="font-bold">Other Forms: </Text>{entry.otherForms}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <>
      <TouchableOpacity onPress={() => setModalVisible(true)}>
        <Text className="text-indigo-600 underline text-2xl font-semibold">{word}</Text>
      </TouchableOpacity>
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/30">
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
                  <DictionaryCard key={idx} entry={entry} />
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
};

export default SmartDictionary;
