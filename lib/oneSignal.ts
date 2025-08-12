import { OneSignal } from 'react-native-onesignal';

// OneSignal App ID - Replace with your actual OneSignal App ID
const ONESIGNAL_APP_ID = process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID || 'YOUR_ONESIGNAL_APP_ID_HERE';

export const initializeOneSignal = async () => {
  // Initialize OneSignal
  OneSignal.initialize(ONESIGNAL_APP_ID);

  // Request permissions for push notifications and wait for result
  const granted = await OneSignal.Notifications.requestPermission(true);

  // Handle notification clicks
  OneSignal.Notifications.addEventListener('click', (event) => {
    // console.log('OneSignal: notification clicked:', event);
    // Handle notification click here (navigate to specific screen, etc.)
  });

  // Handle notification received while app is in foreground
  OneSignal.Notifications.addEventListener('foregroundWillDisplay', (event) => {
    // console.log('OneSignal: notification will show in foreground:', event);
    
    // You can prevent the notification from showing:
    // event.preventDefault();
    
    // Or display it:
    event.getNotification().display();
  });

  return granted;
};

// Set user ID (optional - useful for targeting specific users)
export const setOneSignalUserId = (userId: string) => {
  OneSignal.login(userId);
};

// Add tags for user segmentation (optional)
export const setOneSignalTags = (tags: Record<string, string>) => {
  OneSignal.User.addTags(tags);
};

// Remove user (when user logs out)
export const logoutOneSignal = () => {
  OneSignal.logout();
}; 