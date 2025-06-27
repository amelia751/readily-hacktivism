// import { Play } from 'lucide-react-native';
// import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// interface TutorVideoProps {
//   isPlaying: boolean;
// }

// export default function TutorVideo({ isPlaying }: TutorVideoProps) {
//   return (
//     <View style={styles.container}>
//       {/* Video Background */}
//       <Image
//         source={{ uri: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop' }}
//         style={styles.backgroundImage}
//         resizeMode="cover"
//       />
      
//       {/* Overlay */}
//       <View style={styles.overlay} />
      
//       {/* AI Tutor Avatar */}
//       <View style={styles.tutorInfo}>
//         <View style={styles.avatarContainer}>
//           <Text style={styles.avatarText}>AI</Text>
//         </View>
//         <Text style={styles.tutorName}>Sofia - Spanish Tutor</Text>
//         <View style={styles.onlineIndicator} />
//       </View>

//       {/* Current Topic */}
//       <View style={styles.topicContainer}>
//         <Text style={styles.topicText}>Lesson 3: Greetings</Text>
//       </View>

//       {/* Play/Pause Button */}
//       {!isPlaying && (
//         <View style={styles.playButtonContainer}>
//           <TouchableOpacity style={styles.playButton}>
//             <Play size={32} color="white" strokeWidth={2} />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* Subtitles */}
//       {isPlaying && (
//         <View style={styles.subtitlesContainer}>
//           <View style={styles.subtitles}>
//             <Text style={styles.subtitleText}>
//               "Hola, buenos días. ¿Cómo está usted?"
//             </Text>
//             <Text style={styles.subtitleTranslation}>
//               Hello, good morning. How are you?
//             </Text>
//           </View>
//         </View>
//       )}

//       {/* Progress Bar */}
//       <View style={styles.progressContainer}>
//         <View style={styles.progressBar} />
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     position: 'relative',
//   },
//   backgroundImage: {
//     width: '100%',
//     height: '100%',
//   },
//   overlay: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     backgroundColor: 'rgba(0, 0, 0, 0.3)',
//   },
//   tutorInfo: {
//     position: 'absolute',
//     top: 16,
//     left: 16,
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255, 255, 255, 0.9)',
//     borderRadius: 20,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//   },
//   avatarContainer: {
//     width: 32,
//     height: 32,
//     backgroundColor: '#4f46e5',
//     borderRadius: 16,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 8,
//   },
//   avatarText: {
//     color: 'white',
//     fontSize: 14,
//     fontWeight: 'bold',
//     fontFamily: 'Inter-Bold',
//   },
//   tutorName: {
//     color: '#111827',
//     fontSize: 14,
//     fontFamily: 'Inter-Medium',
//   },
//   onlineIndicator: {
//     width: 8,
//     height: 8,
//     backgroundColor: '#10b981',
//     borderRadius: 4,
//     marginLeft: 8,
//   },
//   topicContainer: {
//     position: 'absolute',
//     top: 16,
//     right: 16,
//     backgroundColor: 'rgba(255, 255, 255, 0.9)',
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//   },
//   topicText: {
//     color: '#111827',
//     fontSize: 14,
//     fontFamily: 'Inter-Medium',
//   },
//   playButtonContainer: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   playButton: {
//     backgroundColor: '#4f46e5',
//     padding: 16,
//     borderRadius: 32,
//   },
//   subtitlesContainer: {
//     position: 'absolute',
//     bottom: 16,
//     left: 16,
//     right: 16,
//   },
//   subtitles: {
//     backgroundColor: 'rgba(255, 255, 255, 0.95)',
//     borderRadius: 8,
//     padding: 12,
//   },
//   subtitleText: {
//     color: '#111827',
//     textAlign: 'center',
//     fontSize: 16,
//     fontFamily: 'Inter-Regular',
//   },
//   subtitleTranslation: {
//     color: '#6b7280',
//     textAlign: 'center',
//     fontSize: 14,
//     marginTop: 4,
//     fontFamily: 'Inter-Regular',
//   },
//   progressContainer: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     height: 4,
//     backgroundColor: 'rgba(255, 255, 255, 0.3)',
//   },
//   progressBar: {
//     height: 4,
//     backgroundColor: '#4f46e5',
//     width: '35%',
//   },
// });


import { Play } from 'lucide-react-native';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TutorVideoProps {
  isPlaying: boolean;
}

export default function TutorVideo({ isPlaying }: TutorVideoProps) {
  return (
    <View style={styles.container}>
      {/* Video Background */}
      <Image
        source={{ uri: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop' }}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      
      {/* Overlay */}
      <View style={styles.overlay} />
      
      {/* AI Tutor Avatar */}
      <View style={styles.tutorInfo}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>AI</Text>
        </View>
        <Text style={styles.tutorName}>Sofia - Spanish Tutor</Text>
        <View style={styles.onlineIndicator} />
      </View>

      {/* Current Topic */}
      <View style={styles.topicContainer}>
        <Text style={styles.topicText}>Lesson 3: Greetings</Text>
      </View>

      {/* Play/Pause Button */}
      {!isPlaying && (
        <View style={styles.playButtonContainer}>
          <TouchableOpacity style={styles.playButton}>
            <Play size={32} color="white" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      )}

      {/* Subtitles */}
      {isPlaying && (
        <View style={styles.subtitlesContainer}>
          <View style={styles.subtitles}>
            <Text style={styles.subtitleText}>
              "Hola, buenos días. ¿Cómo está usted?"
            </Text>
            <Text style={styles.subtitleTranslation}>
              Hello, good morning. How are you?
            </Text>
          </View>
        </View>
      )}

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  tutorInfo: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  avatarContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#4f46e5',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: 'Inter-Bold',
  },
  tutorName: {
    color: '#111827',
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
  onlineIndicator: {
    width: 8,
    height: 8,
    backgroundColor: '#10b981',
    borderRadius: 4,
    marginLeft: 8,
  },
  topicContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  topicText: {
    color: '#111827',
    fontSize: 14,
    fontFamily: 'Inter-Medium',
  },
  playButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    backgroundColor: '#4f46e5',
    padding: 16,
    borderRadius: 32,
  },
  subtitlesContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  subtitles: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 8,
    padding: 12,
  },
  subtitleText: {
    color: '#111827',
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  subtitleTranslation: {
    color: '#6b7280',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 4,
    fontFamily: 'Inter-Regular',
  },
  progressContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#4f46e5',
    width: '35%',
  },
});