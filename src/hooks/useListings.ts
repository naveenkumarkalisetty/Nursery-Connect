import { addPlantListing, decrementPlantStock, listenToMyListings, listenToSellerOrders, updatePlantListing } from '@/services/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';
import { useProfile } from './useProfile';

export function useListings() {
    const [listings, setListings] = useState<any[]>([]);
    const [sellerOrders, setSellerOrders] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth();
    const { profile } = useProfile();

    const isNursery = profile?.type === 'Nursery';

    useEffect(() => {
        if (!user?.uid || !isNursery) {
            setIsLoading(false);
            return;
        }

        const unsubListings = listenToMyListings(user.uid, (data) => {
            setListings(data);
            setIsLoading(false);
        });

        const unsubOrders = listenToSellerOrders(user.uid, (data) => {
            setSellerOrders(data);
        });

        return () => {
            unsubListings();
            unsubOrders();
        };
    }, [user?.uid, isNursery]);

    return { listings, sellerOrders, isLoading, isNursery, addPlantListing, updatePlantListing, decrementPlantStock };
}
