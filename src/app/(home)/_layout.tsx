import { collection, doc, getFirestore, onSnapshot } from '@react-native-firebase/firestore';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../hooks/useAuth';

export default function HomeLayout() {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isNewUser, setIsNewUser] = useState<boolean>(false);

    useEffect(() => {
        if (!user?.uid) return;

        const db = getFirestore();
        // Removed the unnecessary `await` here
        const userDocRef = doc(collection(db, 'users'), user.uid);

        // Use onSnapshot to listen to real-time changes
        const unsubscribe = onSnapshot(userDocRef, (userDoc) => {
            if (!userDoc.exists()) {
                setIsNewUser(true);
            } else {
                setIsNewUser(false);
            }
            setIsLoading(false);
        }, (err) => {
            console.log(err);
            setIsLoading(false);
        });

        // Cleanup listener on unmount
        return () => unsubscribe();
    }, [user]);

    if (isLoading) {
        return (
            <View className="flex-1 bg-white dark:bg-black items-center justify-center">
                <ActivityIndicator color={"#6366f1"} size="large" />
            </View>
        );
    }
    return (
        <Stack>
            <Stack.Protected guard={isNewUser} >
                <Stack.Screen name="details" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={!isNewUser}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="product/[id]" options={{ headerShown: false }} />
                <Stack.Screen name="order-history" options={{ headerShown: false }} />
                <Stack.Screen name="wishlist" options={{ headerShown: false }} />
                <Stack.Screen name="edit-profile" options={{ headerShown: false }} />
                <Stack.Screen name="settings" options={{ headerShown: false }} />
                <Stack.Screen name="sellers/add-listing" options={{ headerShown: false }} />
                <Stack.Screen name="sellers/seller-listings" options={{ headerShown: false }} />
                <Stack.Screen name="sellers/seller-orders" options={{ headerShown: false }} />
                <Stack.Screen name="sellers/seller-ratings" options={{ headerShown: false }} />
                <Stack.Screen name="notifications" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="add-review" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
                <Stack.Screen name="checkout/order-summary" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
                <Stack.Screen name="checkout/shipping-address" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="checkout/payment-method" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="checkout/order-success" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
            </Stack.Protected>
        </Stack>
    );
}
