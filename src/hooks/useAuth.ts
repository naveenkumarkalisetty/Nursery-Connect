import { FirebaseAuthTypes, getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import { useEffect, useState } from 'react';
import { registerForPushNotificationsAsync } from '../services/notifications';

export function useAuth() {
    const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const auth = getAuth();

        // This listener fires automatically whenever the user logs in or logs out
        // It also fires once immediately upon initialization with the current state
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);

            if (currentUser) {
                // Register for push notifications when user logs in
                registerForPushNotificationsAsync(currentUser.uid);
            }
        });

        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);

    return { user, isLoading };
}
