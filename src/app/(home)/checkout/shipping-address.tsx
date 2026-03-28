import { useProfile } from '@/hooks/useProfile';
import { addAddress } from '@/services/firestore';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ShippingAddress() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { cartItems, totalAmount } = params;
    const { profile } = useProfile();

    const addresses = profile?.addresses || [];
    const [selectedIndex, setSelectedIndex] = useState(addresses.length > 0 ? 0 : -1);

    // Add address modal state
    const [showAddModal, setShowAddModal] = useState(false);
    const [newLabel, setNewLabel] = useState('Home');
    const [newName, setNewName] = useState(profile?.name || '');
    const [newAddress, setNewAddress] = useState('');
    const [newCity, setNewCity] = useState(profile?.city || '');
    const [newPincode, setNewPincode] = useState(profile?.pincode || '');
    const [saving, setSaving] = useState(false);

    const handleAddAddress = async () => {
        if (!newName.trim() || !newAddress.trim() || !newCity.trim() || !newPincode.trim()) {
            Alert.alert('Required', 'Please fill all fields');
            return;
        }
        setSaving(true);
        const result = await addAddress({
            label: newLabel,
            name: newName.trim(),
            addressLine: newAddress.trim(),
            city: newCity.trim(),
            pincode: newPincode.trim(),
        });
        setSaving(false);
        if (result) {
            setShowAddModal(false);
            // Auto-select the newly added address (will be the last one after profile refreshes)
            setTimeout(() => setSelectedIndex(addresses.length), 500);
        } else {
            Alert.alert('Error', 'Failed to save address');
        }
    };

    const handleNext = () => {
        if (selectedIndex < 0 || !addresses[selectedIndex]) {
            Alert.alert('Required', 'Please select or add a shipping address');
            return;
        }
        const addr = addresses[selectedIndex];
        router.push({
            pathname: '/checkout/payment-method' as any,
            params: {
                totalAmount: totalAmount,
                addressName: addr.name,
                addressLine: addr.addressLine,
                addressCity: addr.city,
                addressPincode: addr.pincode,
                cartItems: cartItems,
            }
        });
    };

    const labelIcons: Record<string, string> = {
        Home: 'home',
        Work: 'briefcase',
        Other: 'map-marker',
    };

    return (
        <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black" edges={['top']}>
            {/* Header */}
            <View className="flex-row items-center justify-between px-4 mt-2 mb-4">
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#334155" />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">Shipping Address</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Step Indicator */}
            <View className="flex-row items-center justify-center px-8 mb-6">
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <MaterialCommunityIcons name="check" size={16} color="white" />
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">CART</Text>
                </View>
                <View className="flex-1 h-0.5 bg-green-500 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-green-500 items-center justify-center">
                        <Text className="text-white font-bold text-sm">2</Text>
                    </View>
                    <Text className="text-green-600 text-xs font-bold mt-1">ADDRESS</Text>
                </View>
                <View className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-700 mx-3" />
                <View className="items-center">
                    <View className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 items-center justify-center">
                        <Text className="text-gray-500 font-bold text-sm">3</Text>
                    </View>
                    <Text className="text-gray-400 text-xs font-bold mt-1">PAYMENT</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }} className="px-4">
                <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Saved Addresses</Text>

                {/* Address Cards */}
                {addresses.map((addr: any, index: number) => (
                    <TouchableOpacity
                        key={addr.id || index}
                        onPress={() => setSelectedIndex(index)}
                        className={`bg-white dark:bg-gray-800 rounded-2xl p-4 mb-3 border-2 ${selectedIndex === index ? 'border-green-500' : 'border-transparent'}`}
                    >
                        <View className="flex-row items-start">
                            <View className={`w-11 h-11 rounded-xl items-center justify-center mr-3 ${selectedIndex === index ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                <MaterialCommunityIcons
                                    name={(labelIcons[addr.label] || 'map-marker') as any}
                                    size={22}
                                    color={selectedIndex === index ? '#22c55e' : '#9ca3af'}
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs text-gray-400 font-bold uppercase tracking-wider">{addr.label || 'Home'}</Text>
                                <Text className="text-base font-bold text-gray-900 dark:text-white mt-0.5">{addr.name}</Text>
                                <Text className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{addr.addressLine}</Text>
                                <Text className="text-sm text-gray-500 dark:text-gray-400">{addr.city} - {addr.pincode}</Text>
                            </View>
                            <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selectedIndex === index ? 'border-green-500 bg-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                                {selectedIndex === index && <MaterialCommunityIcons name="check" size={14} color="white" />}
                            </View>
                        </View>
                    </TouchableOpacity>
                ))}

                {/* No addresses state */}
                {addresses.length === 0 && (
                    <View className="bg-white dark:bg-gray-800 rounded-2xl p-6 items-center mb-4">
                        <MaterialCommunityIcons name="map-marker-off-outline" size={40} color="#9ca3af" />
                        <Text className="text-gray-500 dark:text-gray-400 text-sm mt-2 text-center">No saved addresses yet. Add one to continue.</Text>
                    </View>
                )}

                {/* Add New Address Button */}
                <TouchableOpacity
                    onPress={() => setShowAddModal(true)}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-4 border-2 border-dashed border-gray-200 dark:border-gray-600 flex-row items-center justify-center mb-6"
                >
                    <MaterialCommunityIcons name="plus" size={20} color="#22c55e" />
                    <Text className="text-green-600 font-bold ml-2">Add New Address</Text>
                </TouchableOpacity>

                {/* Delivery Info */}
                <View className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4">
                    <Text className="text-green-800 dark:text-green-300 font-bold text-sm">🌿 Eco-Friendly Shipping</Text>
                    <Text className="text-green-700 dark:text-green-400 text-xs mt-1">All our plants are shipped in 100% biodegradable packaging to keep your garden green.</Text>
                </View>
            </ScrollView>

            {/* Bottom Bar */}
            <View className="absolute bottom-0 w-full px-5 py-4 pb-8 bg-[#f8fafc]/95 dark:bg-black/95 border-t border-gray-100 dark:border-dark-border">
                <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-gray-500 dark:text-gray-400 text-sm">Deliver to: <Text className="text-gray-900 dark:text-white font-bold">{selectedIndex >= 0 && addresses[selectedIndex] ? addresses[selectedIndex].label : '—'}</Text></Text>
                    <Text className="text-green-600 text-xs font-bold uppercase tracking-wider">Est. Delivery: 2-3 Days</Text>
                </View>
                <TouchableOpacity
                    onPress={handleNext}
                    className="bg-green-500 py-4 rounded-full items-center flex-row justify-center"
                >
                    <Text className="text-white font-bold text-lg mr-2">Next</Text>
                    <MaterialCommunityIcons name="arrow-right" size={20} color="white" />
                </TouchableOpacity>
            </View>

            {/* Add Address Modal */}
            <Modal visible={showAddModal} animationType="slide">
                <SafeAreaView className="flex-1 bg-[#f8fafc] dark:bg-black">
                    <View className="flex-row items-center justify-between px-4 pt-4 pb-3">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">New Address</Text>
                        <TouchableOpacity onPress={() => setShowAddModal(false)}>
                            <MaterialCommunityIcons name="close" size={24} color="#9ca3af" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView className="px-4" showsVerticalScrollIndicator={false}>
                        {/* Label Selector */}
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Label</Text>
                        <View className="flex-row mb-5" style={{ gap: 10 }}>
                            {['Home', 'Work', 'Other'].map(label => (
                                <TouchableOpacity
                                    key={label}
                                    onPress={() => setNewLabel(label)}
                                    className={`flex-1 py-3 rounded-xl items-center ${newLabel === label ? 'bg-green-500' : 'bg-white dark:bg-dark-elevated'}`}
                                >
                                    <Text className={`font-bold text-sm ${newLabel === label ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`}>{label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Name */}
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Full Name *</Text>
                        <View className="bg-white dark:bg-gray-800 rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-gray-700 mb-4">
                            <TextInput value={newName} onChangeText={setNewName} placeholder="Your name" placeholderTextColor="#9ca3af" className="text-base text-gray-800 dark:text-white" />
                        </View>

                        {/* Address Line */}
                        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Address *</Text>
                        <View className="bg-white dark:bg-gray-800 rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-gray-700 mb-4">
                            <TextInput value={newAddress} onChangeText={setNewAddress} placeholder="House no, street, area" placeholderTextColor="#9ca3af" multiline className="text-base text-gray-800 dark:text-white" />
                        </View>

                        {/* City + Pincode */}
                        <View className="flex-row mb-4" style={{ gap: 12 }}>
                            <View className="flex-1">
                                <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">City *</Text>
                                <View className="bg-white dark:bg-gray-800 rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-gray-700">
                                    <TextInput value={newCity} onChangeText={setNewCity} placeholder="City" placeholderTextColor="#9ca3af" className="text-base text-gray-800 dark:text-white" />
                                </View>
                            </View>
                            <View className="flex-1">
                                <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">Pincode *</Text>
                                <View className="bg-white dark:bg-gray-800 rounded-2xl px-4 py-3.5 border border-gray-100 dark:border-gray-700">
                                    <TextInput value={newPincode} onChangeText={setNewPincode} placeholder="Pincode" placeholderTextColor="#9ca3af" keyboardType="number-pad" className="text-base text-gray-800 dark:text-white" />
                                </View>
                            </View>
                        </View>



                        <TouchableOpacity onPress={handleAddAddress} disabled={saving} className={`py-4 rounded-full items-center mb-6 ${saving ? 'bg-gray-400' : 'bg-green-500'}`}>
                            {saving ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Save Address</Text>}
                        </TouchableOpacity>
                    </ScrollView>
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
}
