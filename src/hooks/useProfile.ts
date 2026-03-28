import { listenToUserProfile, saveUserProfile } from "@/services/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";

export function useProfile() {
    const [profile, setProfile] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { user, isLoading: authLoading } = useAuth();

    useEffect(() => {
        if (!user?.uid) {
            setIsLoading(false);
            return;
        }

        const unsub = listenToUserProfile(user.uid, (data) => {
            setProfile(data);
            setIsLoading(false);
        });
        return () => unsub();
    }, [user?.uid, authLoading]);

    return { profile, isLoading, saveUserProfile };
}
