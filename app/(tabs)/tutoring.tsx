// import TutorVideo from '@/components/TutorVideo';
// import Whiteboard from '@/components/Whiteboard';
// import { Mic, MicOff, Pause, Play, RotateCcw, Save } from 'lucide-react-native';
// import { useState } from 'react';
// import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const { width } = Dimensions.get('window');
// const isTablet = width > 768;

// export default function TutorScreen() {
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [isMuted, setIsMuted] = useState(false);
//   const [currentLesson] = useState('Spanish Basics: Greetings');

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <Text style={styles.title}>AI Language Tutor</Text>
//         <Text style={styles.subtitle}>{currentLesson}</Text>
//       </View>

//       {/* Main Content */}
//       <View style={styles.content}>
//         {isTablet ? (
//           // Tablet Layout - Side by Side
//           <View style={styles.tabletLayout}>
//             <View style={styles.videoContainer}>
//               <TutorVideo isPlaying={isPlaying} />
//             </View>
//             <View style={styles.whiteboardContainer}>
//               <Whiteboard />
//             </View>
//           </View>
//         ) : (
//           // Mobile Layout - Stacked
//           <View style={styles.mobileLayout}>
//             <View style={styles.videoContainer}>
//               <TutorVideo isPlaying={isPlaying} />
//             </View>
//             <View style={styles.whiteboardContainer}>
//               <Whiteboard />
//             </View>
//           </View>
//         )}
//       </View>

//       {/* Controls */}
//       <View style={styles.controls}>
//         <View style={styles.controlsTop}>
//           <View style={styles.playbackControls}>
//             <TouchableOpacity
//               onPress={() => setIsPlaying(!isPlaying)}
//               style={styles.playButton}
//             >
//               {isPlaying ? (
//                 <Pause size={20} color="white" strokeWidth={2} />
//               ) : (
//                 <Play size={20} color="white" strokeWidth={2} />
//               )}
//             </TouchableOpacity>
            
//             <TouchableOpacity
//               onPress={() => setIsMuted(!isMuted)}
//               style={styles.controlButton}
//             >
//               {isMuted ? (
//                 <MicOff size={20} color="#6b7280" strokeWidth={2} />
//               ) : (
//                 <Mic size={20} color="#6b7280" strokeWidth={2} />
//               )}
//             </TouchableOpacity>
//           </View>

//           <View style={styles.utilityControls}>
//             <TouchableOpacity style={styles.controlButton}>
//               <RotateCcw size={20} color="#6b7280" strokeWidth={2} />
//             </TouchableOpacity>
            
//             <TouchableOpacity style={styles.controlButton}>
//               <Save size={20} color="#6b7280" strokeWidth={2} />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Lesson Progress */}
//         <View style={styles.progressSection}>
//           <View style={styles.progressHeader}>
//             <Text style={styles.progressLabel}>Lesson Progress</Text>
//             <Text style={styles.progressPercent}>65%</Text>
//           </View>
//           <View style={styles.progressBar}>
//             <View style={[styles.progressFill, { width: '65%' }]} />
//           </View>
//         </View>

//         {/* Quick Actions */}
//         <View style={styles.quickActions}>
//           <TouchableOpacity style={styles.actionButton}>
//             <Text style={styles.actionButtonText}>Ask Question</Text>
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.actionButton}>
//             <Text style={styles.actionButtonText}>Practice Mode</Text>
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.primaryActionButton}>
//             <Text style={styles.primaryActionButtonText}>Next Lesson</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f9fafb',
//   },
//   header: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#ffffff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e5e7eb',
//   },
//   title: {
//     color: '#111827',
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 4,
//     fontFamily: 'Inter-Bold',
//   },
//   subtitle: {
//     color: '#6b7280',
//     fontSize: 14,
//     fontFamily: 'Inter-Regular',
//   },
//   content: {
//     flex: 1,
//   },
//   tabletLayout: {
//     flex: 1,
//     flexDirection: 'row',
//   },
//   mobileLayout: {
//     flex: 1,
//   },
//   videoContainer: {
//     flex: 1,
//     backgroundColor: 'black',
//   },
//   whiteboardContainer: {
//     flex: 1,
//     backgroundColor: '#ffffff',
//   },
//   controls: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#ffffff',
//     borderTopWidth: 1,
//     borderTopColor: '#e5e7eb',
//   },
//   controlsTop: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 12,
//   },
//   playbackControls: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   playButton: {
//     backgroundColor: '#4f46e5',
//     padding: 12,
//     borderRadius: 20,
//   },
//   controlButton: {
//     backgroundColor: '#f3f4f6',
//     padding: 12,
//     borderRadius: 20,
//   },
//   utilityControls: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   progressSection: {
//     marginBottom: 8,
//   },
//   progressHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 4,
//   },
//   progressLabel: {
//     color: '#6b7280',
//     fontSize: 14,
//     fontFamily: 'Inter-Regular',
//   },
//   progressPercent: {
//     color: '#6b7280',
//     fontSize: 14,
//     fontFamily: 'Inter-Regular',
//   },
//   progressBar: {
//     backgroundColor: '#e5e7eb',
//     height: 8,
//     borderRadius: 4,
//   },
//   progressFill: {
//     backgroundColor: '#4f46e5',
//     height: 8,
//     borderRadius: 4,
//   },
//   quickActions: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   actionButton: {
//     backgroundColor: '#f3f4f6',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   actionButtonText: {
//     color: '#374151',
//     fontSize: 14,
//     fontFamily: 'Inter-Medium',
//   },
//   primaryActionButton: {
//     backgroundColor: '#4f46e5',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   primaryActionButtonText: {
//     color: 'white',
//     fontSize: 14,
//     fontFamily: 'Inter-Medium',
//   },
// });




import TutorVideo from '@/components/TutorVideo';
import Whiteboard from '@/components/Whiteboard';
import { Mic, MicOff, Pause, Play, RotateCcw, Save } from 'lucide-react-native';
import { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isTablet = width > 768;

export default function TutorScreen() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentLesson] = useState('Spanish Basics: Greetings');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>AI Language Tutor</Text>
        <Text style={styles.subtitle}>{currentLesson}</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {isTablet ? (
          // Tablet Layout - Side by Side
          <View style={styles.tabletLayout}>
            <View style={styles.videoContainer}>
              <TutorVideo isPlaying={isPlaying} />
            </View>
            <View style={styles.whiteboardContainer}>
              <Whiteboard />
            </View>
          </View>
        ) : (
          // Mobile Layout - Stacked
          <View style={styles.mobileLayout}>
            <View style={styles.videoContainer}>
              <TutorVideo isPlaying={isPlaying} />
            </View>
            <View style={styles.whiteboardContainer}>
              <Whiteboard />
            </View>
          </View>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.controlsTop}>
          <View style={styles.playbackControls}>
            <TouchableOpacity
              onPress={() => setIsPlaying(!isPlaying)}
              style={styles.playButton}
            >
              {isPlaying ? (
                <Pause size={20} color="white" strokeWidth={2} />
              ) : (
                <Play size={20} color="white" strokeWidth={2} />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => setIsMuted(!isMuted)}
              style={styles.controlButton}
            >
              {isMuted ? (
                <MicOff size={20} color="#6b7280" strokeWidth={2} />
              ) : (
                <Mic size={20} color="#6b7280" strokeWidth={2} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.utilityControls}>
            <TouchableOpacity style={styles.controlButton}>
              <RotateCcw size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.controlButton}>
              <Save size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Lesson Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Lesson Progress</Text>
            <Text style={styles.progressPercent}>65%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: '65%' }]} />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Ask Question</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Practice Mode</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.primaryActionButton}>
            <Text style={styles.primaryActionButtonText}>Next Lesson</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    color: '#111827',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
    fontFamily: 'Inter-Bold',
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  content: {
    flex: 1,
  },
  tabletLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  mobileLayout: {
    flex: 1,
  },
  videoContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  whiteboardContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  controls: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  controlsTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  playbackControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playButton: {
    backgroundColor: '#4f46e5',
    padding: 12,
    borderRadius: 20,
  },
  controlButton: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 20,
  },
  utilityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressSection: {
    marginBottom: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    color: '#6b7280',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  progressPercent: {
    color: '#6b7280',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  progressBar: {
    backgroundColor: '#e5e7eb',
    height: 8,
    borderRadius: 4,
  },
  progressFill: {
    backgroundColor: '#4f46e5',
    height: 8,
    borderRadius: 4,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#374151',
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
  primaryActionButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  primaryActionButtonText: {
    color: 'white',
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
});