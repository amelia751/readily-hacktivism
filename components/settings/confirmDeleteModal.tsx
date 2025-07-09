import { AlertTriangle, X } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Modal, Text, TouchableOpacity, View } from 'react-native';

interface ConfirmDeleteModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  courseName: string;
}

export default function ConfirmDeleteModal({
  visible,
  onClose,
  onConfirm,
  loading,
  courseName
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ 
        flex: 1, 
        backgroundColor: 'rgba(0,0,0,0.5)', 
        justifyContent: 'center', 
        alignItems: 'center',
        paddingHorizontal: 20
      }}>
        <View style={{ 
          backgroundColor: 'white', 
          borderRadius: 20, 
          padding: 24, 
          width: '100%', 
          maxWidth: 400 
        }}>
          {/* Header */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: 20 
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <AlertTriangle size={24} color="#ef4444" strokeWidth={2} />
              <Text style={{ 
                fontSize: 18, 
                fontWeight: 'bold', 
                color: '#1f2937' 
              }}>
                Delete Course
              </Text>
            </View>
            <TouchableOpacity 
              onPress={onClose}
              style={{ 
                width: 32, 
                height: 32, 
                borderRadius: 16, 
                backgroundColor: '#f3f4f6', 
                justifyContent: 'center', 
                alignItems: 'center' 
              }}
            >
              <X size={18} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <Text style={{ 
            fontSize: 16, 
            color: '#374151', 
            lineHeight: 24, 
            marginBottom: 12 
          }}>
            Are you sure you want to delete your{' '}
            <Text style={{ fontWeight: '600', color: '#1f2937' }}>
              {courseName}
            </Text>
            {' '}course?
          </Text>
          
          <Text style={{ 
            fontSize: 14, 
            color: '#6b7280', 
            lineHeight: 20, 
            marginBottom: 24 
          }}>
            This action cannot be undone. All your progress, lessons, and course data will be permanently deleted.
          </Text>

          {/* Buttons */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#f8fafc',
                borderWidth: 1,
                borderColor: '#e2e8f0',
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 12,
                alignItems: 'center',
                opacity: loading ? 0.5 : 1
              }}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={{ 
                color: '#475569', 
                fontSize: 16, 
                fontWeight: '500' 
              }}>
                Cancel
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#ef4444',
                paddingVertical: 12,
                paddingHorizontal: 16,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
                opacity: loading ? 0.7 : 1
              }}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading && (
                <ActivityIndicator size="small" color="white" />
              )}
              <Text style={{ 
                color: 'white', 
                fontSize: 16, 
                fontWeight: '600' 
              }}>
                {loading ? 'Deleting...' : 'Delete Course'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
} 