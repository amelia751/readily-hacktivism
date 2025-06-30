import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomAlert from './components/ui/CustomAlert';

export default function TestScreen() {
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    title?: string;
    text: string;
    type?: 'info' | 'success' | 'warning' | 'error';
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    text: '',
  });

  const showAlert = (config: typeof alertConfig) => {
    setAlertConfig({ ...config, visible: true });
  };

  const hideAlert = () => {
    setAlertConfig(prev => ({ ...prev, visible: false }));
  };

  const handleConfirm = () => {
    console.log('Confirmed!');
    hideAlert();
  };

  const handleCancel = () => {
    console.log('Cancelled!');
    hideAlert();
  };

  return (
    <>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Custom Alert Testing</Text>
            <Text style={styles.subtitle}>
              Test our beautiful custom alert component with different types and configurations
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alert Types</Text>
            
            <TouchableOpacity
              style={[styles.button, styles.infoButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                title: 'Information',
                text: 'This is an informational alert. It provides helpful information to the user.',
              })}
            >
              <Text style={styles.buttonText}>Show Info Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.successButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'success',
                title: 'Success!',
                text: 'Your action was completed successfully. Everything went as expected.',
              })}
            >
              <Text style={styles.buttonText}>Show Success Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.warningButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'warning',
                title: 'Warning',
                text: 'Please be careful! This action may have unintended consequences.',
              })}
            >
              <Text style={styles.buttonText}>Show Warning Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.errorButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'error',
                title: 'Error Occurred',
                text: 'Something went wrong. Please try again or contact support.',
              })}
            >
              <Text style={styles.buttonText}>Show Error Alert</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interactive Alerts</Text>
            
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'warning',
                title: 'Delete Item',
                text: 'Are you sure you want to delete this item? This action cannot be undone.',
                showCancel: true,
                confirmText: 'Delete',
                cancelText: 'Keep',
              })}
            >
              <Text style={styles.buttonText}>Show Confirmation Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                text: 'This is a simple alert with just an OK button and no title.',
                confirmText: 'Got it',
              })}
            >
              <Text style={styles.buttonText}>Show Simple Alert</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'success',
                title: 'Practice Complete',
                text: 'Congratulations! You\'ve completed today\'s language practice session. You earned 50 XP points!',
                confirmText: 'Continue Learning',
              })}
            >
              <Text style={styles.buttonText}>Show Practice Alert</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Long Text Example</Text>
            
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() => showAlert({
                visible: false,
                type: 'info',
                title: 'Terms and Conditions',
                text: 'By continuing to use this app, you agree to our terms of service and privacy policy. Your data will be processed according to our guidelines to provide you with the best learning experience possible.',
                showCancel: true,
                confirmText: 'I Agree',
                cancelText: 'Not Now',
              })}
            >
              <Text style={styles.buttonText}>Show Long Text Alert</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <CustomAlert
          visible={alertConfig.visible}
          onClose={hideAlert}
          title={alertConfig.title}
          text={alertConfig.text}
          type={alertConfig.type}
          showCancel={alertConfig.showCancel}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e293b',
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'Inter-SemiBold',
    marginBottom: 16,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryButton: {
    backgroundColor: '#4f46e5',
  },
  infoButton: {
    backgroundColor: '#3b82f6',
  },
  successButton: {
    backgroundColor: '#10b981',
  },
  warningButton: {
    backgroundColor: '#f59e0b',
  },
  errorButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter-SemiBold',
  },
}); 