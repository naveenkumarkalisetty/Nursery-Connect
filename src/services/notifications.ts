import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDoc, getFirestore, updateDoc } from '@react-native-firebase/firestore';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
// Set up background handler to always show notifications when they arrive
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync(userId: string) {
  // Check user settings for push notifications
  try {
    const savedToggles = await AsyncStorage.getItem('user_settings');
    if (savedToggles) {
      const toggles = JSON.parse(savedToggles);
      if (toggles.n1 === false) { // n1 is Push Notifications
        console.log('Push Notifications are disabled in settings');
        return;
      }
    }
  } catch (err) {
    console.log('Error checking push notification settings:', err);
  }

  if (!Device.isDevice) {
    console.log('Must use physical device for Push Notifications');
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Failed to get push token for push notification!');
    return;
  }

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync();
    const token = tokenData.data;

    // Save the token to the seller's user document in Firestore
    if (userId) {
      const storedToken = await AsyncStorage.getItem('expoPushToken');
      if (storedToken === token) {
        console.log("Token is same, skipping storing in firebase");
        return;
      }
      await AsyncStorage.setItem('expoPushToken', token);
      const db = getFirestore();
      const docRef = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        await updateDoc(docRef, {
          expoPushToken: token
        });
      }
      console.log('Expo Push Token saved to Firestore:', token);
    }
  } catch (error) {
    console.log('Error getting or saving push token:', error);
  }

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }
}

export async function sendOrderNotificationToSeller(sellerId: string, plantName: string, orderId: string) {
  try {
    const sellerDoc = await getDoc(doc(getFirestore(), 'users', sellerId));
    const sellerData = sellerDoc.data();


    // If the seller has a token, send the notification!
    if (sellerData && sellerData.expoPushToken) {

      const message = {
        to: sellerData.expoPushToken,
        sound: 'default',
        title: 'New Order Received! 🎉',
        body: `You have a new order request for ${plantName}. Open the app to check!`,
        data: { orderId: orderId, type: 'seller_new_order' },
      };

      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });



      console.log('Notification sent to seller:', sellerId);
    }
  } catch (error) {
    console.error("Error sending notification:", error);
  }
}

export async function sendOrderItemStatusNotification(buyerId: string, orderId: string, status: string) {
  try {
    const buyerDoc = await getDoc(doc(getFirestore(), 'users', buyerId));
    const buyerData = buyerDoc.data();

    if (buyerData && buyerData.expoPushToken) {
      const displayStatus = status.charAt(0).toUpperCase() + status.slice(1);
      const message = {
        to: buyerData.expoPushToken,
        sound: 'default',
        title: `Order ${displayStatus}! 📦`,
        body: `Your order #${orderId.slice(-8).toUpperCase()} has been marked as ${status.toLowerCase()}. Open the app to track your order!`,
        data: { orderId: orderId, type: 'buyer_order_status' },
      };

      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      console.log('Notification sent to buyer:', buyerId);
    }
  } catch (err) {
    console.error("Error sending notification", err);
  }
}