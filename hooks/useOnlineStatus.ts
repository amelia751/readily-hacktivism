import { account, APPWRITE_USER_DATABASE_ID, databases } from '@/lib/appwrite';
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

const APPWRITE_FRIEND_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_FRIEND_COLLECTION_ID;

export const useOnlineStatus = () => {
  const hasSetOnlineRef = useRef(false);

  // Helper function to check if user is authenticated
  const isUserAuthenticated = async (): Promise<boolean> => {
    try {
      await account.get();
      return true;
    } catch (error) {
      // User is not authenticated (guest role)
      return false;
    }
  };

  useEffect(() => {
    // Set user online when the hook initializes (app starts)
    const setUserOnline = async () => {
      if (!hasSetOnlineRef.current) {
        try {
          const isAuthenticated = await isUserAuthenticated();
          if (!isAuthenticated) {
            console.log('User not authenticated, skipping online status update');
            return;
          }

          const user = await account.get();
          await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID!,
            APPWRITE_FRIEND_COLLECTION_ID!,
            user.$id,
            { status: 'online' }
          );
          hasSetOnlineRef.current = true;
          console.log('User status set to online');
        } catch (error) {
          console.error('Failed to set user online:', error);
        }
      }
    };

    setUserOnline();

    // Handle app state changes (background/foreground)
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      try {
        const isAuthenticated = await isUserAuthenticated();
        if (!isAuthenticated) {
          console.log('User not authenticated, skipping status update');
          return;
        }

        const user = await account.get();
        
        if (nextAppState === 'active') {
          // App comes to foreground - set online
          await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID!,
            APPWRITE_FRIEND_COLLECTION_ID!,
            user.$id,
            { status: 'online' }
          );
          console.log('App foregrounded - user set to online');
        } else if (nextAppState === 'background' || nextAppState === 'inactive') {
          // App goes to background - set offline
          await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID!,
            APPWRITE_FRIEND_COLLECTION_ID!,
            user.$id,
            { status: 'offline' }
          );
          console.log('App backgrounded - user set to offline');
        }
      } catch (error) {
        console.error('Failed to update user status on app state change:', error);
      }
    };

    // Listen to app state changes
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Cleanup: set user offline when component unmounts (app closes)
    return () => {
      subscription.remove();
      
      // Set user offline when app is closing
      const setUserOffline = async () => {
        try {
          const isAuthenticated = await isUserAuthenticated();
          if (!isAuthenticated) {
            console.log('User not authenticated, skipping offline status update');
            return;
          }

          const user = await account.get();
          await databases.updateDocument(
            APPWRITE_USER_DATABASE_ID!,
            APPWRITE_FRIEND_COLLECTION_ID!,
            user.$id,
            { status: 'offline' }
          );
          console.log('App closing - user set to offline');
        } catch (error) {
          console.error('Failed to set user offline on app close:', error);
        }
      };

      setUserOffline();
    };
  }, []);
}; 