import { listenToAllListings } from '@/services/firestore';
import { useEffect, useMemo, useState } from 'react';
import { getAllPlants } from '../data/plants';

export function useSearch(initialCategory?: string) {
    const [firestoreListings, setFirestoreListings] = useState<any[]>([]);
    const [query, setQuery] = useState('');
    const [activeSort, setActiveSort] = useState('Popular');
    const [activeCategory, setActiveCategory] = useState(initialCategory || '');

    useEffect(() => {
        const unsub = listenToAllListings((data) => {
            setFirestoreListings(data);
        });
        return () => unsub();
    }, []);

    // Merge static plants + Firestore listings, deduplicate by id
    const allPlants = useMemo(() => {
        const staticPlants = getAllPlants();
        const seen = new Set(staticPlants.map(p => p.id));
        const merged = [...staticPlants];
        for (const listing of firestoreListings) {
            if (!seen.has(listing.id)) {
                seen.add(listing.id);
                merged.push(listing);
            }
        }
        return merged;
    }, [firestoreListings]);

    // Filter by query + category
    const results = useMemo(() => {
        let filtered = allPlants;

        // Category filter
        if (activeCategory) {
            const cat = activeCategory.toLowerCase();
            filtered = filtered.filter(p =>
                (p.subtitle && p.subtitle.toLowerCase().includes(cat)) ||
                (p.category && p.category.toLowerCase().includes(cat)) ||
                (p.plantName && p.plantName.toLowerCase().includes(cat)) ||
                (p.description && p.description.toLowerCase().includes(cat))
            );
        }

        // Text search filter
        let q = query.trim();
        if (q) {
            q = q.toLowerCase();
            filtered = filtered.filter(p =>
                (p.plantName && p.plantName.toLowerCase().includes(q)) ||
                (p.subtitle && p.subtitle.toLowerCase().includes(q)) ||
                (p.description && p.description.toLowerCase().includes(q))
            );
        }

        return filtered;
    }, [query, activeCategory, allPlants]);

    // Sort
    const sortedResults = useMemo(() => {
        const sorted = [...results];
        if (activeSort === 'Price') {
            sorted.sort((a, b) => a.price - b.price);
        }
        return sorted;
    }, [results, activeSort]);

    return {
        query,
        setQuery,
        activeSort,
        setActiveSort,
        activeCategory,
        setActiveCategory,
        results: sortedResults,
        allPlants,
    };
}
