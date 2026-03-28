import { addToWishlist, listenToWishlist, removeFromWishlist } from "@/services/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";


export function useWishlist() {
    const [items, setItems] = useState<any[]>([]);
    const { user } = useAuth();

    useEffect(() => {
        if (!user?.uid) return;

        const unsub = listenToWishlist(user.uid, setItems)
        return () => unsub();
    }, [user?.uid]);

    return { items, addToWishlist, removeFromWishlist }
}
