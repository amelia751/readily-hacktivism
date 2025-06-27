// import { Eraser, Palette, Pen, RotateCcw, Save, Type } from 'lucide-react-native';
// import { useState } from 'react';
// import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// export default function Whiteboard() {
//   const [selectedTool, setSelectedTool] = useState<'pen' | 'eraser' | 'text'>('pen');
//   const [selectedColor, setSelectedColor] = useState('#4f46e5');

//   const colors = ['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

//   const notes = [
//     { id: 1, text: 'Hola = Hello', type: 'vocabulary' },
//     { id: 2, text: 'Buenos días = Good morning', type: 'vocabulary' },
//     { id: 3, text: '¿Cómo está? = How are you? (formal)', type: 'grammar' },
//     { id: 4, text: 'Muy bien = Very well', type: 'vocabulary' },
//   ];

//   return (
//     <View style={styles.container}>
//       {/* Toolbar */}
//       <View style={styles.toolbar}>
//         <View style={styles.toolGroup}>
//           <TouchableOpacity
//             onPress={() => setSelectedTool('pen')}
//             style={[styles.toolButton, selectedTool === 'pen' && styles.activeToolButton]}
//           >
//             <Pen size={18} color={selectedTool === 'pen' ? 'white' : '#6b7280'} strokeWidth={2} />
//           </TouchableOpacity>
          
//           <TouchableOpacity
//             onPress={() => setSelectedTool('eraser')}
//             style={[styles.toolButton, selectedTool === 'eraser' && styles.activeToolButton]}
//           >
//             <Eraser size={18} color={selectedTool === 'eraser' ? 'white' : '#6b7280'} strokeWidth={2} />
//           </TouchableOpacity>
          
//           <TouchableOpacity
//             onPress={() => setSelectedTool('text')}
//             style={[styles.toolButton, selectedTool === 'text' && styles.activeToolButton]}
//           >
//             <Type size={18} color={selectedTool === 'text' ? 'white' : '#6b7280'} strokeWidth={2} />
//           </TouchableOpacity>
//         </View>

//         <View style={styles.toolGroup}>
//           <TouchableOpacity style={styles.toolButton}>
//             <RotateCcw size={18} color="#6b7280" strokeWidth={2} />
//           </TouchableOpacity>
          
//           <TouchableOpacity style={styles.toolButton}>
//             <Save size={18} color="#6b7280" strokeWidth={2} />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* Color Palette */}
//       <View style={styles.colorPalette}>
//         <Palette size={16} color="#6b7280" strokeWidth={2} />
//         <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorScroll}>
//           <View style={styles.colorContainer}>
//             {colors.map((color) => (
//               <TouchableOpacity
//                 key={color}
//                 onPress={() => setSelectedColor(color)}
//                 style={[
//                   styles.colorButton,
//                   { backgroundColor: color },
//                   selectedColor === color && styles.selectedColorButton
//                 ]}
//               />
//             ))}
//           </View>
//         </ScrollView>
//       </View>

//       {/* Drawing Area */}
//       <View style={styles.drawingArea}>
//         {/* Grid Pattern */}
//         <View style={styles.gridPattern}>
//           {Array.from({ length: 20 }).map((_, i) => (
//             <View key={i} style={styles.gridLine} />
//           ))}
//         </View>

//         {/* Notes */}
//         <ScrollView style={styles.notesContainer}>
//           <Text style={styles.notesTitle}>Lesson Notes</Text>
          
//           {notes.map((note) => (
//             <View key={note.id} style={styles.noteItem}>
//               <View style={styles.noteHeader}>
//                 <Text style={styles.noteType}>{note.type.toUpperCase()}</Text>
//               </View>
//               <Text style={styles.noteText}>{note.text}</Text>
//             </View>
//           ))}

//           {/* Practice Section */}
//           <View style={styles.practiceSection}>
//             <Text style={styles.practiceTitle}>Practice Area</Text>
//             <Text style={styles.practiceSubtitle}>
//               Try writing the new vocabulary words here:
//             </Text>
            
//             {/* Practice Lines */}
//             {Array.from({ length: 5 }).map((_, i) => (
//               <View key={i} style={styles.practiceLine}>
//                 <Text style={styles.practicePrompt}>
//                   {i === 0 ? 'Hola: _______________' : 
//                    i === 1 ? 'Buenos días: _______________' :
//                    i === 2 ? '¿Cómo está?: _______________' :
//                    '_______________'}
//                 </Text>
//               </View>
//             ))}
//           </View>
//         </ScrollView>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#ffffff',
//   },
//   toolbar: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: '#f9fafb',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e5e7eb',
//   },
//   toolGroup: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//   },
//   toolButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: '#ffffff',
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   activeToolButton: {
//     backgroundColor: '#4f46e5',
//     borderColor: '#4f46e5',
//   },
//   colorPalette: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     backgroundColor: '#f9fafb',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e5e7eb',
//   },
//   colorScroll: {
//     marginLeft: 12,
//   },
//   colorContainer: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   colorButton: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     borderWidth: 2,
//     borderColor: '#e5e7eb',
//   },
//   selectedColorButton: {
//     borderColor: '#111827',
//     borderWidth: 3,
//   },
//   drawingArea: {
//     flex: 1,
//     backgroundColor: 'white',
//     margin: 16,
//     borderRadius: 8,
//     position: 'relative',
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   gridPattern: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     opacity: 0.1,
//   },
//   gridLine: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#d1d5db',
//     height: '5%',
//   },
//   notesContainer: {
//     flex: 1,
//     padding: 16,
//   },
//   notesTitle: {
//     color: '#111827',
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 16,
//     fontFamily: 'Inter-Bold',
//   },
//   noteItem: {
//     marginBottom: 12,
//     padding: 12,
//     backgroundColor: '#ede9fe',
//     borderRadius: 8,
//     borderLeftWidth: 4,
//     borderLeftColor: '#4f46e5',
//   },
//   noteHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 4,
//   },
//   noteType: {
//     color: '#4f46e5',
//     fontSize: 12,
//     fontWeight: '600',
//     fontFamily: 'Inter-SemiBold',
//   },
//   noteText: {
//     color: '#111827',
//     fontSize: 16,
//     fontFamily: 'Inter-Regular',
//   },
//   practiceSection: {
//     marginTop: 24,
//     padding: 16,
//     backgroundColor: '#f9fafb',
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#e5e7eb',
//   },
//   practiceTitle: {
//     color: '#111827',
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 12,
//     fontFamily: 'Inter-Bold',
//   },
//   practiceSubtitle: {
//     color: '#6b7280',
//     fontSize: 14,
//     marginBottom: 16,
//     fontFamily: 'Inter-Regular',
//   },
//   practiceLine: {
//     borderBottomWidth: 1,
//     borderBottomColor: '#d1d5db',
//     marginBottom: 16,
//     paddingBottom: 8,
//   },
//   practicePrompt: {
//     color: '#9ca3af',
//     fontSize: 14,
//     fontFamily: 'Inter-Regular',
//   },
// });


import { Eraser, Palette, Pen, RotateCcw, Save, Type } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Whiteboard() {
  const [selectedTool, setSelectedTool] = useState<'pen' | 'eraser' | 'text'>('pen');
  const [selectedColor, setSelectedColor] = useState('#4f46e5');

  const colors = ['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];

  const notes = [
    { id: 1, text: 'Hola = Hello', type: 'vocabulary' },
    { id: 2, text: 'Buenos días = Good morning', type: 'vocabulary' },
    { id: 3, text: '¿Cómo está? = How are you? (formal)', type: 'grammar' },
    { id: 4, text: 'Muy bien = Very well', type: 'vocabulary' },
  ];

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.toolGroup}>
          <TouchableOpacity
            onPress={() => setSelectedTool('pen')}
            style={[styles.toolButton, selectedTool === 'pen' && styles.activeToolButton]}
          >
            <Pen size={18} color={selectedTool === 'pen' ? 'white' : '#6b7280'} strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setSelectedTool('eraser')}
            style={[styles.toolButton, selectedTool === 'eraser' && styles.activeToolButton]}
          >
            <Eraser size={18} color={selectedTool === 'eraser' ? 'white' : '#6b7280'} strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => setSelectedTool('text')}
            style={[styles.toolButton, selectedTool === 'text' && styles.activeToolButton]}
          >
            <Type size={18} color={selectedTool === 'text' ? 'white' : '#6b7280'} strokeWidth={2} />
          </TouchableOpacity>
        </View>

        <View style={styles.toolGroup}>
          <TouchableOpacity style={styles.toolButton}>
            <RotateCcw size={18} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.toolButton}>
            <Save size={18} color="#6b7280" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Color Palette */}
      <View style={styles.colorPalette}>
        <Palette size={16} color="#6b7280" strokeWidth={2} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorScroll}>
          <View style={styles.colorContainer}>
            {colors.map((color) => (
              <TouchableOpacity
                key={color}
                onPress={() => setSelectedColor(color)}
                style={[
                  styles.colorButton,
                  { backgroundColor: color },
                  selectedColor === color && styles.selectedColorButton
                ]}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Drawing Area */}
      <View style={styles.drawingArea}>
        {/* Grid Pattern */}
        <View style={styles.gridPattern}>
          {Array.from({ length: 20 }).map((_, i) => (
            <View key={i} style={styles.gridLine} />
          ))}
        </View>

        {/* Notes */}
        <ScrollView style={styles.notesContainer}>
          <Text style={styles.notesTitle}>Lesson Notes</Text>
          
          {notes.map((note) => (
            <View key={note.id} style={styles.noteItem}>
              <View style={styles.noteHeader}>
                <Text style={styles.noteType}>{note.type.toUpperCase()}</Text>
              </View>
              <Text style={styles.noteText}>{note.text}</Text>
            </View>
          ))}

          {/* Practice Section */}
          <View style={styles.practiceSection}>
            <Text style={styles.practiceTitle}>Practice Area</Text>
            <Text style={styles.practiceSubtitle}>
              Try writing the new vocabulary words here:
            </Text>
            
            {/* Practice Lines */}
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={i} style={styles.practiceLine}>
                <Text style={styles.practicePrompt}>
                  {i === 0 ? 'Hola: _______________' : 
                   i === 1 ? 'Buenos días: _______________' :
                   i === 2 ? '¿Cómo está?: _______________' :
                   '_______________'}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  toolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  activeToolButton: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  colorPalette: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  colorScroll: {
    marginLeft: 12,
  },
  colorContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  colorButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  selectedColorButton: {
    borderColor: '#111827',
    borderWidth: 3,
  },
  drawingArea: {
    flex: 1,
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  gridPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  gridLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    height: '5%',
  },
  notesContainer: {
    flex: 1,
    padding: 16,
  },
  notesTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    fontFamily: 'Inter-Bold',
  },
  noteItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#ede9fe',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4f46e5',
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  noteType: {
    color: '#4f46e5',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
  noteText: {
    color: '#111827',
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  practiceSection: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  practiceTitle: {
    color: '#111827',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    fontFamily: 'Inter-Bold',
  },
  practiceSubtitle: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 16,
    fontFamily: 'Inter-Regular',
  },
  practiceLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
    marginBottom: 16,
    paddingBottom: 8,
  },
  practicePrompt: {
    color: '#9ca3af',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
});