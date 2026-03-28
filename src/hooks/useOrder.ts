import { cancelOrder, createOrder, listenToOrders } from '@/services/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
export function useOrder() {
    const [orders, setOrders] = useState<any[]>([]);
    const { user, isLoading } = useAuth();
    useEffect(() => {
        if (isLoading || !user?.uid) return;

        const unsub = listenToOrders(user.uid, setOrders);

        return () => unsub();
    }, [isLoading, user?.uid])

    return { orders, createOrder, cancelOrder };
}