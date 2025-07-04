import CustomAlert from '@/components/ui/CustomAlert';
import { account, APPWRITE_SENTENCE_AUDIO_BUCKET_ID, storage } from '@/lib/appwrite';
import { processSentence } from '@/utils/sentenceProcessor';
import { useQuery } from '@tanstack/react-query';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Keyboard, ScrollView, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { Course, fetchCourse } from '../../lib/queries';

const testSentence = "我觉得很开心";

// Add types for TTSVoicePlayer props
interface TTSVoicePlayerProps {
  label: string;
  audioID: string | null;
}

function TTSVoicePlayer({ label, audioID }: TTSVoicePlayerProps) {
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const player = useAudioPlayer(audioUri ? { uri: audioUri } : undefined);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    let isMounted = true;
    async function fetchAudio() {
      if (!audioID) return;
      const localPath = FileSystem.cacheDirectory + audioID + ".mp3";
      const fileUrl = storage.getFileView(APPWRITE_SENTENCE_AUDIO_BUCKET_ID, audioID).toString();
      try {
        await FileSystem.deleteAsync(localPath, { idempotent: true }).catch(() => {});
        const { uri: downloadedUri } = await FileSystem.downloadAsync(fileUrl, localPath);
        if (isMounted) setAudioUri(downloadedUri);
      } catch {
        if (isMounted) setAudioUri(null);
      }
    }
    fetchAudio();
    return () => { isMounted = false; };
  }, [audioID]);

  return (
    <TouchableOpacity
      style={{
        backgroundColor: '#FEE2E2',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 16,
        alignSelf: 'flex-start',
        marginBottom: 8,
      }}
      onPress={async () => {
        if (status?.isLoaded) {
          await player.seekTo(0);
          await player.play();
        } else {
          await player.play();
        }
      }}
      disabled={!audioUri}
    >
      <Text style={{ color: '#B91C1C', fontWeight: 'bold', fontSize: 16 }}>
        {label === "male1" && "🧑‍🦰"}
        {label === "male2" && "🧔"}
        {label === "female1" && "👩"}
        {label === "female2" && "👩‍🦳"}
        {` ${label} `}
        {audioUri ? "" : "(loading...)"}
      </Text>
    </TouchableOpacity>
  );
}

// Add type for result
interface UsageResult {
  [key: string]: any;
  male1?: string;
  male2?: string;
  female1?: string;
  female2?: string;
}

export default function UsageTest() {
  const [result, setResult] = useState<UsageResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState('');
  const [userLoading, setUserLoading] = useState(true);
  const [userError, setUserError] = useState('');
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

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
        console.error('Error fetching Appwrite user:', error);
      } finally {
        if (!cancelled) setUserLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleProcessUsage = async () => {
    if (!current_learn || !current_instruct) {
      setAlertConfig({
        title: 'Missing',
        text: 'Select both learn and instruct languages first.',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const parsed = await processSentence({
        sentence: testSentence,
        language: current_learn,
        gender: current_instruct as "Male" | "Female",
      });
      setResult(parsed as UsageResult);
      setAlertConfig({
        title: 'Success',
        text: 'Saved to Appwrite!',
        type: 'success'
      });
      setShowAlert(true);
    } catch (err: any) {
      setAlertConfig({
        title: 'Error',
        text: err?.message || String(err),
        type: 'error'
      });
      setShowAlert(true);
    }
    setLoading(false);
  };

  if (userLoading) {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ padding: 20 }}>
          <ActivityIndicator />
          <Text>Loading user info…</Text>
        </View>
      </TouchableWithoutFeedback>
    );
  }

  if (!userId) {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={{ padding: 20 }}>
          <Text style={{ color: 'red' }}>
            {userError || 'You are not logged in to Appwrite.'}
          </Text>
        </View>
      </TouchableWithoutFeedback>
    );
  }

  // Render each TTS player if available
  const voices: { label: string; uuid: string | null }[] = [
    { label: 'male1', uuid: result?.male1 ?? null },
    { label: 'male2', uuid: result?.male2 ?? null },
    { label: 'female1', uuid: result?.female1 ?? null },
    { label: 'female2', uuid: result?.female2 ?? null },
  ].filter(v => v.uuid);

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <ScrollView style={{ padding: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
          Usage Sentence Processor Test
        </Text>
        <Text style={{ marginBottom: 8 }}>
          <Text style={{ fontWeight: 'bold' }}>Current Learn Language:</Text> {current_learn || '(none)'}
        </Text>
        <Text style={{ marginBottom: 8 }}>
          <Text style={{ fontWeight: 'bold' }}>Current Instruct Language:</Text> {current_instruct || '(none)'}
        </Text>
        <Text style={{ marginBottom: 16 }}>
          <Text style={{ fontWeight: 'bold' }}>Testing Sentence: </Text>
          {testSentence}
        </Text>
        <Button
          title="Process Usage"
          onPress={handleProcessUsage}
          disabled={loading || !userId || !current_learn || !current_instruct}
        />
        {loading && <ActivityIndicator style={{ marginTop: 20 }} />}
        {result ? (
          <View
            style={{
              marginTop: 20,
              padding: 10,
              backgroundColor: '#f5f5f5',
              borderRadius: 5,
              maxHeight: 600,
              minHeight: 60,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Translation:</Text>
            <Text style={{ fontSize: 16, marginBottom: 10 }}>
              {result?.[current_instruct]}
            </Text>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Processed Output (Raw):</Text>
            <ScrollView style={{ marginTop: 8 }}>
              <Text selectable style={{ fontFamily: 'Menlo', fontSize: 10 }}>
                {JSON.stringify(result, null, 2)}
              </Text>
            </ScrollView>
            {voices.length > 0 && (
              <View style={{ marginTop: 16 }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>TTS Voices:</Text>
                {voices.map(v => (
                  <TTSVoicePlayer key={v.label} label={v.label} audioID={v.uuid} />
                ))}
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </TouchableWithoutFeedback>
  );
}
