import { Feather } from '@expo/vector-icons';
import { FirebaseAuthTypes, getAuth, signInWithPhoneNumber } from '@react-native-firebase/auth';
import { collection, doc, getDoc, getFirestore } from '@react-native-firebase/firestore';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PhoneAuth() {
    const [phone, setPhone] = useState<string>('');
    const [code, setCode] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const firebaseAuth = getAuth();
    const [confirm, setConfirm] = useState<FirebaseAuthTypes.ConfirmationResult | null>(null);

    async function sendOTP() {
        if (!phone) return;
        setIsLoading(true);
        try {
            // Include country code if not present. Depending on your needs, you might want this adjustable.
            const phoneNumber = `+91${phone}`;
            console.log("Sending OTP to:", phoneNumber);
            const confirmation = await signInWithPhoneNumber(firebaseAuth, phoneNumber);
            // console.log("Confirmation received ", confirmation);
            setConfirm(confirmation);
        } catch (error: any) {
            console.error("OTP Error:", error);
            const errorMessage = error?.message || "Unknown error occurred";
            alert(`Failed to send OTP:\n${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }

    async function verifyOTP() {
        if (!code) return;
        setIsLoading(true);
        try {
            // This confirm method triggers the standard Firebase onAuthStateChanged event 
            // inside _layout.tsx the moment it succeeds. The layout will then automatically
            // check Firestore and route the user to either the details page or the home page!
            const result = await confirm?.confirm(code);
            console.log("User signed in successfully:", result);

            if (!result) {
                alert("Failed to sign in");
                return;
            }
            const user = result.user;
            // console.log("User signed in successfully:", user);

            const db = getFirestore();
            const userDocRef = await doc(collection(db, 'users'), user.uid);
            const userDoc = await getDoc(userDocRef);
            if (!userDoc.exists()) {
                router.push({
                    pathname: './details',
                    params: { user: JSON.stringify(user) }
                })
            } else {
                router.replace('/');
            }
        } catch (error: any) {
            alert("Invalid OTP");
            console.error(error);
            setIsLoading(false);
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1 px-6 justify-center"
            >
                {/* Header Section */}
                <View className="items-center mb-12">
                    <View className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/30 rounded-full items-center justify-center mb-6 border border-indigo-100 dark:border-indigo-800/50">
                        <Feather name="smartphone" size={40} color="#6366f1" />
                    </View>
                    <Text className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                        {!confirm ? "Welcome" : "Verify Phone"}
                    </Text>
                    <Text className="text-base text-slate-500 dark:text-slate-400 text-center px-4 leading-relaxed">
                        {!confirm
                            ? "Enter your phone number to sign in or create an account"
                            : `We've sent an SMS with an activation code to your phone`
                        }
                    </Text>
                </View>

                {/* Input Section */}
                <View className="gap-y-4">
                    {!confirm ? (
                        <>
                            <View className="flex-row items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-1 h-16 shadow-sm">
                                <Feather name="phone" size={20} color="#64748b" />
                                <Text className="text-slate-900 dark:text-white ml-3 text-lg font-medium">+91</Text>
                                <View className="w-[1px] h-6 bg-slate-200 dark:bg-slate-700 mx-3" />
                                <TextInput
                                    className="flex-1 text-lg text-slate-900 dark:text-white h-full"
                                    placeholder="Phone Number"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="phone-pad"
                                    value={phone}
                                    onChangeText={setPhone}
                                    autoFocus
                                />
                            </View>

                            <Pressable
                                onPress={sendOTP}
                                disabled={isLoading || phone.length < 10}
                                className={`h-16 rounded-2xl items-center justify-center flex-row shadow-sm mt-2 ${phone.length >= 10 ? 'bg-indigo-600' : 'bg-indigo-400 dark:bg-indigo-600/50'
                                    }`}
                                style={({ pressed }) => ({
                                    opacity: pressed ? 0.9 : 1,
                                    transform: [{ scale: pressed ? 0.98 : 1 }]
                                })}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <>
                                        <Text className="text-white text-lg font-semibold mr-2">Continue</Text>
                                        <Feather name="arrow-right" size={20} color="white" />
                                    </>
                                )}
                            </Pressable>
                        </>
                    ) : (
                        <>
                            <View className="flex-row items-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-1 h-16 shadow-sm">
                                <Feather name="lock" size={20} color="#64748b" />
                                <TextInput
                                    className="flex-1 text-2xl text-slate-900 dark:text-white ml-3 tracking-[0.5em] h-full"
                                    placeholder="000000"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="number-pad"
                                    maxLength={6}
                                    value={code}
                                    onChangeText={setCode}
                                    autoFocus
                                />
                            </View>

                            <Pressable
                                onPress={verifyOTP}
                                disabled={isLoading || code.length < 6}
                                className={`h-16 rounded-2xl items-center justify-center flex-row shadow-sm mt-2 ${code.length >= 6 ? 'bg-indigo-600' : 'bg-indigo-400 dark:bg-indigo-600/50'
                                    }`}
                                style={({ pressed }) => ({
                                    opacity: pressed ? 0.9 : 1,
                                    transform: [{ scale: pressed ? 0.98 : 1 }]
                                })}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white text-lg font-semibold">Verify & Sign In</Text>
                                )}
                            </Pressable>

                            <Pressable
                                onPress={() => {
                                    setConfirm(null);
                                    setCode('');
                                }}
                                className="mt-6 items-center flex-row justify-center py-2"
                                style={({ pressed }) => ({
                                    opacity: pressed ? 0.6 : 1,
                                })}
                            >
                                <Feather name="edit-2" size={14} color="#6366f1" />
                                <Text className="text-indigo-600 dark:text-indigo-400 font-medium text-base ml-2">
                                    Change phone number
                                </Text>
                            </Pressable>
                        </>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}