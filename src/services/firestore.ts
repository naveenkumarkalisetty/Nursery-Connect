import { getAuth } from '@react-native-firebase/auth';
import { addDoc, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, getFirestore, increment, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from "@react-native-firebase/firestore";
import { sendOrderItemStatusNotification, sendOrderNotificationToSeller } from './notifications';


function getUid() {
    const uid = getAuth().currentUser?.uid;
    return uid;
}
function getDocRef(query: string[]) {
    const db = getFirestore();
    const docRef = doc(db, ...query);
    return docRef;
}

export function listenToUserProfile(uid: string, callback: (profile: any) => void) {
    const db = getFirestore();
    const userDocRef = doc(db, 'users', uid);
    return onSnapshot(userDocRef, (snapshot) => {
        if (snapshot.exists()) {
            callback({ id: snapshot.id, ...snapshot.data() });
        } else {
            callback(null);
        }
    }, (error) => {
        console.log('User profile listener error:', error);
        callback(null);
    });
}

export async function saveUserProfile(data: { name: string, bio: string; city: string; pincode: string, phone: string, profilePicture: string }) {
    const uid = getUid();
    if (!uid) {
        console.log("No user ID found");
        return false;
    }
    const userDocRef = getDocRef(['users', uid])

    try {
        await setDoc(userDocRef, {
            ...data,
            updatedAt: serverTimestamp(),
        }, { merge: true });
        console.log('User data saved successfully');
        return true;
    } catch (err) {
        console.log(err || "Error occured while saving user data");
        return false;
    }
}

export async function addAddress(address: { label: string; name: string; addressLine: string; city: string; pincode: string; }) {
    const uid = getUid();
    if (!uid) {
        console.log("No user ID found");
        return false;
    }
    const userDocRef = getDocRef(['users', uid]);
    try {
        await updateDoc(userDocRef, {
            addresses: arrayUnion({ ...address, id: Date.now().toString() }),
        });
        console.log('Address added successfully');
        return true;
    } catch (err) {
        console.log(err || "Error adding address");
        return false;
    }
}

export async function addToWishlist(plant: { id: string; plantName: string; price: number; image: string; stockQuantity: number; sellerId: string }) {
    const uid = getUid();
    if (!uid) {
        console.log("No user ID found");
        return false;
    }
    const wishlistDocRef = getDocRef(['users', uid, 'wishlist', plant.id]);
    try {
        await setDoc(wishlistDocRef, {
            ...plant,
            addedAt: serverTimestamp(),
        });
        console.log('Plant added to wishlist successfully');
        return true;
    } catch (err) {
        console.log(err || "Error occured while adding to wishlist");
        return false;
    }
}

export async function removeFromWishlist(plantId: string) {
    const uid = getUid();
    if (!uid) {
        console.log("No user ID found");
        return false;
    }

    const wishlistDocRef = getDocRef(['users', uid, 'wishlist', plantId]);

    try {
        await deleteDoc(wishlistDocRef);
        console.log('Plant removed from wishlist successfully');
        return true;
    } catch (err) {
        console.log(err || "Error occured while removing from wishlist");
        return false;
    }
}

export async function createOrder(items: any[], totalAmount: number): Promise<string[] | null> {
    const uid = getUid();
    if (!uid) {
        console.log("No user Id has found");
        return null;
    }
    const db = getFirestore();
    const ordersRef = collection(db, 'orders');

    // Generate a unique checkoutId to link multi-seller orders from the same checkout
    const checkoutId = `chk_${uid}_${Date.now()}`;

    try {
        // Group items by sellerId
        const sellerGroups: Record<string, any[]> = {};
        for (const item of items) {
            const sid = item.sellerId || 'unknown';
            if (!sellerGroups[sid]) sellerGroups[sid] = [];
            sellerGroups[sid].push(item);
        }

        // Create one order doc per seller
        const sellerEntries = Object.entries(sellerGroups);
        const orderPromises = sellerEntries.map(([sellerId, sellerItems]) => {
            // For single-seller orders, use the passed totalAmount (includes delivery etc.)
            // For multi-seller, recalculate per-seller subtotals
            const sellerTotal = sellerEntries.length === 1
                ? totalAmount
                : sellerItems.reduce((sum: number, i: any) => sum + (i.price * (i.quantity || 1)), 0);
            return addDoc(ordersRef, {
                buyerId: uid,
                sellerId,
                checkoutId,
                items: sellerItems,
                totalAmount: sellerTotal,
                createdAt: serverTimestamp(),
                status: 'pending',
            });
        });

        const docs = await Promise.all(orderPromises);
        const orderIds = docs.map((d: any) => d.id);

        // Notify each seller about their new order
        sellerEntries.forEach(([sellerId, sellerItems], index) => {
            sellerItems.forEach((item) => {
                sendOrderNotificationToSeller(sellerId, item.plantName, item.id);
            })
        });

        console.log(`Created ${orderIds.length} order(s) [checkout: ${checkoutId}]:`, orderIds);
        return orderIds;
    } catch (err) {
        console.log(err || "Error occured while creating order");
        return null;
    }
}

export function listenToWishlist(uid: string, callback: (items: any[]) => void) {
    const db = getFirestore();
    const wishlistRef = collection(db, 'users', uid, 'wishlist')
    return onSnapshot(wishlistRef, (snapshot) => {
        const items = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        }))
        callback(items)
    }, (error) => {
        console.log('Wishlist listener error:', error);
        callback([]);
    })
}

export function listenToOrders(uid: string, callback: (orders: any[]) => void) {
    const db = getFirestore();
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, where('buyerId', '==', uid), orderBy('createdAt', 'desc'));

    const statusStyles: Record<string, { color: string; text: string }> = {
        pending: { color: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-300' },
        shipped: { color: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300' },
        delivered: { color: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300' },
        cancelled: { color: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400' },
    };

    const fmt = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });

    return onSnapshot(q, (snapshot) => {
        // Parse all order docs
        const allDocs = snapshot.docs.map((doc: any) => {
            const data = doc.data();
            const status = data.status || 'pending';
            const style = statusStyles[status] || statusStyles.pending;
            const createdAt = data.createdAt?.toDate?.();
            const dateStr = createdAt ? createdAt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
            let deliveryStart = '';
            let deliveryEnd = '';
            if (createdAt) {
                const ds = new Date(createdAt); ds.setDate(ds.getDate() + 3);
                const de = new Date(createdAt); de.setDate(de.getDate() + 5);
                deliveryStart = fmt(ds);
                deliveryEnd = fmt(de);
            }
            return {
                id: doc.id,
                checkoutId: data.checkoutId || doc.id, // fallback for old orders
                date: dateStr,
                status: status.charAt(0).toUpperCase() + status.slice(1),
                statusColor: style.color,
                statusText: style.text,
                deliveryStart,
                deliveryEnd,
                sellerId: data.sellerId || '',
                items: (data.items || []).map((item: any) => ({
                    ...item,
                    plantName: item.plantName || item.name || '',
                })),
                total: data.totalAmount || 0,
                createdAt,
            };
        });

        // Group by checkoutId
        const grouped: Record<string, any[]> = {};
        for (const order of allDocs) {
            if (!grouped[order.checkoutId]) grouped[order.checkoutId] = [];
            grouped[order.checkoutId].push(order);
        }

        // Build grouped orders
        const orders = Object.entries(grouped).map(([checkoutId, group]) => {
            const first = group[0]; // use first order for date, delivery, etc.
            const allItems = group.flatMap((o: any) => o.items);
            const grandTotal = group.reduce((sum: number, o: any) => sum + o.total, 0) + (group.length > 1 ? 49 : 0);
            // Use worst status: if any pending → pending, if any shipped → shipped
            const statusPriority: Record<string, number> = { Pending: 0, Shipped: 1, Delivered: 2, Cancelled: 3 };
            const worstStatus = group.reduce((worst: any, o: any) =>
                (statusPriority[o.status] ?? 0) < (statusPriority[worst.status] ?? 0) ? o : worst
                , first);

            return {
                id: checkoutId,
                date: first.date,
                status: worstStatus.status,
                statusColor: worstStatus.statusColor,
                statusText: worstStatus.statusText,
                deliveryStart: first.deliveryStart,
                deliveryEnd: first.deliveryEnd,
                items: allItems,
                total: grandTotal,
                sellerCount: group.length,
                sellerOrders: group, // individual seller orders for breakdown
            };
        });

        callback(orders);
    }, (error) => {
        console.log('Orders listener error:', error);
        callback([]);
    })
}

export async function cancelOrder(orderId: string) {
    const uid = getUid();
    if (!uid) {
        console.log("No user Id has found");
        return false;
    }

    const orderDocRef = getDocRef(['orders', orderId])

    try {
        await setDoc(orderDocRef, {
            status: 'cancelled'
        }, { merge: true });
        console.log('Order Cancelled');
        return true;
    } catch (err) {
        console.log(err);
        return false;
    }
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
    const uid = getUid();
    if (!uid) return false;

    const orderDocRef = getDocRef(['orders', orderId]);
    try {
        // Fetch order to get buyerId before updating
        const orderSnap = await getDoc(orderDocRef);

        await setDoc(orderDocRef, {
            status: newStatus
        }, { merge: true });

        console.log(`Order ${orderId} status updated to ${newStatus}`);

        // Notify Buyer of the status change
        if (orderSnap.exists()) {
            const orderData = orderSnap.data() as any;
            if (orderData?.buyerId) {
                sendOrderItemStatusNotification(orderData.buyerId, orderId, newStatus);
            }
        }
        console.log("Sent Notification for updation of status of the product")
        return true;
    } catch (err) {
        console.log(err || 'Error updating order status');
        return false;
    }
}

export async function addPlantListing(data: {
    plantType: string;
    plantName: string;
    category: string;
    price: number;
    originalPrice: number;
    stockQuantity: number;
    description: string;
    city: string;
    pincode: string;
    images: string[];
}) {
    const uid = getUid();
    if (!uid) {
        console.log('No user ID found');
        return false;
    }
    const db = getFirestore();
    const listingsRef = collection(db, 'listings');
    try {
        await addDoc(listingsRef, {
            ...data,
            sellerId: uid,
            createdAt: serverTimestamp(),
            status: 'active',
        });
        console.log('Listing created successfully');
        return true;
    } catch (err) {
        console.log(err || 'Error creating listing');
        return false;
    }
}

export async function updatePlantListing(listingId: string, updates: Record<string, any>) {
    const uid = getUid();
    if (!uid) {
        console.log('No User ID found');
        return false;
    }

    const listingRef = getDocRef(['listings', listingId]);
    try {
        // Auto-set status based on quantity if quantity is being updated
        if ('stockQuantity' in updates && !('status' in updates)) {
            updates.status = updates.stockQuantity <= 0 ? 'sold_out' : 'active';
        }
        await updateDoc(listingRef, {
            ...updates,
            updatedAt: serverTimestamp(),
        });
        console.log('Listing updated successfully');


        return true;
    } catch (err) {
        console.log('Stock Update Skipped: Document does not exist (Likely Mock Data)');
        return false;
    }
}

export async function decrementPlantStock(listingId: string, quantityToSubtract: number) {
    const uid = getUid();
    if (!uid) return false;


    const listingRef = getDocRef(['listings', listingId]);
    try {
        await updateDoc(listingRef, {
            stockQuantity: increment(quantityToSubtract), // sending negative number explicitly from payment-method and positive from cancelorder
            updatedAt: serverTimestamp(),
        });
        return true;
    } catch (err) {
        console.log('Stock Decrement Skipped: Document does not exist (Likely Mock Data)');
        return false;
    }
}

export function listenToMyListings(uid: string, callback: (listings: any[]) => void) {
    const db = getFirestore();
    const listingsRef = collection(db, 'listings');
    const q = query(listingsRef, where('sellerId', '==', uid), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const listings = snapshot.docs
            .map((doc: any) => ({
                id: doc.id,
                ...doc.data()
            }))
            .filter((listing: any) => listing.status !== 'removed');
        callback(listings);
    }, (error) => {
        console.log('Listings listener error:', error);
        callback([]);
    });
}

export function listenToAllListings(callback: (listings: any[]) => void) {
    const db = getFirestore();
    const listingsRef = collection(db, 'listings');
    const q = query(listingsRef, where('status', '==', 'active'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const listings = snapshot.docs.map((doc: any) => {
            const data = doc.data();
            return {
                id: doc.id,
                plantName: data.plantName || data.name || data.plantType || '',
                price: data.price || 0,
                originalPrice: data.originalPrice || null,
                images: data.images || '',
                description: data.description || '',
                category: data.category || '',
                sellerId: data.sellerId || '',
                subtitle: data.category || '',
                rating: data.rating || null,
                quantity: data.quantity ?? null,
                isListing: true,
                stockQuantity: data.stockQuantity ?? null,
                status: data.status,
            };
        });
        callback(listings);
    }, (error) => {
        console.log('All listings listener error:', error);
        callback([]);
    });
}

export async function addReview(reviewData: {
    checkoutId: string;
    plantId: string;
    buyerName: string;
    sellerId: string;
    plantName: string;
    rating: number;
    reviewText: string;
}) {
    const uid = getUid();
    if (!uid) return false;

    // if (reviewData.sellerId === uid) return false;

    // Unique document ID prevents duplicate reviews for the exact same order line item
    const docId = `${reviewData.checkoutId}_${reviewData.plantId}`;
    const reviewRef = getDocRef(['reviews', docId]);

    try {
        await setDoc(reviewRef, {
            ...reviewData,
            buyerId: uid,
            createdAt: serverTimestamp(),
        });

        try {
            const listRef = getDocRef(['listings', reviewData.plantId]);
            const listSnap = await getDoc(listRef);
            if (listSnap.exists()) {
                const db = getFirestore();
                const reviewsQ = query(collection(db, 'reviews'), where('plantId', '==', reviewData.plantId));
                const allReviewsSnap = await getDocs(reviewsQ);
                let total = 0;
                allReviewsSnap.forEach((d: any) => {
                    total += d.data().rating || 0;
                });
                const count = allReviewsSnap.size;
                const avg = count > 0 ? Number((total / count).toFixed(1)) : 0;
                await updateDoc(listRef, { rating: avg, reviewCount: count });
            }
        } catch (updateErr) {
            console.log("Failed to update listing metrics:", updateErr);
        }

        console.log('Review submitted successfully');
        return true;
    } catch (err) {
        console.log('Error adding review:', err);
        return false;
    }
}

export function listenToSellerReviews(sellerId: string, callback: (reviews: any[]) => void) {
    const db = getFirestore();
    const reviewsRef = collection(db, 'reviews');
    // Fetch implicitly without sorting composite query to bypass painful Firebase Index setup
    const q = query(reviewsRef, where('sellerId', '==', sellerId));

    return onSnapshot(q, (snapshot) => {
        const reviews = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data(),
            // Safe fallback logic for dates
            createdAt: doc.data().createdAt?.toDate() || new Date()
        }));

        // Sort descending in JavaScript safely without composite indexes
        reviews.sort((a: any, b: any) => b.createdAt.getTime() - a.createdAt.getTime());

        callback(reviews);
    }, (error) => {
        console.log('Error fetching reviews:', error);
        callback([]);
    });
}

export function listenToPlantReviews(plantId: string, callback: (reviews: any[]) => void) {
    const db = getFirestore();
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('plantId', '==', plantId));

    return onSnapshot(q, (snapshot) => {
        const reviews = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate() || new Date()
        }));

        reviews.sort((a: any, b: any) => b.createdAt.getTime() - a.createdAt.getTime());

        callback(reviews);
    }, (error) => {
        console.log('Error fetching plant reviews:', error);
        callback([]);
    });
}

export function listenToSellerOrders(uid: string, callback: (orders: any[]) => void) {
    const db = getFirestore();
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, where('sellerId', '==', uid), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map((doc: any) => ({
            id: doc.id,
            ...doc.data()
        }));
        callback(orders);
    }, (error) => {
        console.log('Seller orders listener error:', error);
        callback([]);
    });
}
