import { Feather } from '@expo/vector-icons';
import { FirebaseAuthTypes } from '@react-native-firebase/auth';
import { collection, doc, getFirestore, serverTimestamp, setDoc } from '@react-native-firebase/firestore';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { uploadImageAsync } from '@/services/storage';
import {
    ActivityIndicator,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    Text,
    TextInput,
    View,
    useColorScheme
} from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

type UserType = 'Nursery' | 'Customer' | null;

export default function DetailsScreen() {
    const { user } = useLocalSearchParams<{ user: string }>();
    const userData: FirebaseAuthTypes.User = user ? JSON.parse(user) : {};
    const [userType, setUserType] = useState<UserType>(null);
    const [name, setName] = useState('');
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Sync state for re-rendering UI elements outside the animated view
    const [activeStep, setActiveStep] = useState(0);

    // Animation shared value (0 = Step 1, 1 = Step 2)
    const stepIndex = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: withTiming(-stepIndex.value * width, { duration: 350 }) }],
        };
    });

    const goToNextStep = () => {
        if (!userType) {
            alert("Please select a user type");
            return;
        }
        setActiveStep(1);
        stepIndex.value = 1;
    };

    const goToPreviousStep = () => {
        setActiveStep(0);
        stepIndex.value = 0;
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
        if (permissionResult.granted === false) {
            alert("You've refused to allow this app to access your camera!");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    }

    const completeProfile = async () => {
        if (!name.trim()) {
            alert("Please enter your name");
            return;
        }

        setIsLoading(true);
        try {
            if (!userData?.uid) {
                console.error("No user ID found in params.");
                alert("Error: Missing user information.");
                return;
            }

            // Direct reference to the document using the UID
            const db = getFirestore();
            const userDocRef = doc(collection(db, 'users'), userData.uid);

            // Upload profile picture if selected
            let finalProfilePicture = profileImage;
            if (profileImage && profileImage.startsWith('file://')) {
                const uploadedUrl = await uploadImageAsync(profileImage, `profiles/${userData.uid}/profile.jpg`);
                if (uploadedUrl) {
                    finalProfilePicture = uploadedUrl;
                }
            }

            await setDoc(userDocRef, {
                phoneNumber: userData.phoneNumber,
                type: userType,
                name: name.trim(),
                profilePicture: finalProfilePicture,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            }, { merge: true });
            router.replace('/');
        } catch (error) {
            alert("Failed to save profile. Please try again.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-black">
            {/* Header / Progress Indicators */}
            <View className="px-6 pt-2 pb-6 flex-row justify-between items-center z-10 w-full">
                <View className="flex-row space-x-2 gap-x-2">
                    <View className={`h-1.5 w-8 rounded-full ${activeStep >= 0 ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                    <View className={`h-1.5 w-8 rounded-full ${activeStep >= 1 ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                className="flex-1"
            >
                {/* Animated Container for Steps */}
                <Animated.View style={[animatedStyle, { flexDirection: 'row', width: width * 2, flex: 1 }]}>

                    {/* STEP 1: User Type Selection */}
                    <View style={{ width, paddingHorizontal: 24, justifyContent: 'center', paddingBottom: 60 }}>
                        <View className="items-center mb-10">
                            <Text className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                                Who are you?
                            </Text>
                            <Text className="text-base text-slate-500 dark:text-slate-400 text-center px-4 leading-relaxed">
                                Select how you want to use Nursery Connect to personalize your experience.
                            </Text>
                        </View>

                        <View className="gap-y-4">
                            {/* Nursery Option */}
                            <Pressable
                                onPress={() => setUserType('Nursery')}
                                className={`p-5 rounded-3xl border-2 ${userType === 'Nursery'
                                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-dark-elevated'
                                    : 'border-slate-200 dark:border-transparent bg-white dark:bg-dark-elevated'
                                    }`}
                            >
                                <View className="flex-row items-center">
                                    <View className={`w-14 h-14 rounded-full items-center justify-center ${userType === 'Nursery' ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-100 dark:bg-[#293548]'
                                        }`}>
                                        <Feather name="box" size={24} color={userType === 'Nursery' ? 'white' : '#64748b'} />
                                    </View>
                                    <View className="ml-4 flex-1">
                                        <Text className={`text-xl font-bold ${userType === 'Nursery' ? 'text-blue-900 dark:text-white' : 'text-slate-900 dark:text-slate-200'
                                            }`}>Nursery Store</Text>
                                        <Text className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                            I want to sell plants and manage my inventory
                                        </Text>
                                    </View>
                                </View>
                            </Pressable>

                            {/* Customer Option */}
                            <Pressable
                                onPress={() => setUserType('Customer')}
                                className={`p-5 rounded-3xl border-2 ${userType === 'Customer'
                                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-dark-elevated'
                                    : 'border-slate-200 dark:border-transparent bg-white dark:bg-dark-elevated'
                                    }`}
                            >
                                <View className="flex-row items-center">
                                    <View className={`w-14 h-14 rounded-full items-center justify-center ${userType === 'Customer' ? 'bg-blue-600 dark:bg-blue-500' : 'bg-slate-100 dark:bg-[#293548]'
                                        }`}>
                                        <Feather name="user" size={24} color={userType === 'Customer' ? 'white' : '#64748b'} />
                                    </View>
                                    <View className="ml-4 flex-1">
                                        <Text className={`text-xl font-bold ${userType === 'Customer' ? 'text-blue-900 dark:text-white' : 'text-slate-900 dark:text-slate-200'
                                            }`}>Plant Lover</Text>
                                        <Text className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                            I want to buy plants and explore local nurseries
                                        </Text>
                                    </View>
                                </View>
                            </Pressable>
                        </View>
                    </View>

                    {/* STEP 2: Profile Details */}
                    <View style={{ width, paddingHorizontal: 24, justifyContent: 'center', paddingBottom: 60 }}>
                        <View className="items-center mb-10">
                            <Text className="text-3xl font-bold text-slate-900 dark:text-white mb-3">
                                Profile Picture
                            </Text>
                            <Text className="text-base text-slate-500 dark:text-slate-400 text-center px-4 leading-relaxed">
                                Help others recognize you by adding a photo.
                            </Text>
                        </View>

                        <View className="items-center mb-10">
                            {/* Profile Image Picker Circle */}
                            <View className="w-40 h-40 rounded-full bg-slate-50 dark:bg-[#1e293b] items-center justify-center border-2 border-slate-200 dark:border-[#293548] relative">
                                {profileImage ? (
                                    <Image source={{ uri: profileImage }} className="w-full h-full rounded-full" />
                                ) : (
                                    <Feather name="user" size={64} color="#94a3b8" />
                                )}

                                {/* Little blue camera badge */}
                                <Pressable
                                    onPress={takePhoto}
                                    className="absolute bottom-1 right-2 w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-full border-4 border-white dark:border-black items-center justify-center z-10"
                                >
                                    <Feather name="camera" size={18} color="white" />
                                </Pressable>
                            </View>
                        </View>

                        {/* Name Input */}
                        <View className="mb-6 w-full">
                            <View className="flex-row items-center bg-slate-50 dark:bg-[#1e293b] rounded-2xl border border-slate-200 dark:border-transparent px-4 h-14 shadow-sm">
                                <Feather name="user" size={20} color="#64748b" />
                                <TextInput
                                    className="flex-1 text-base text-slate-900 dark:text-white ml-3 h-full"
                                    placeholder="Your Full Name"
                                    placeholderTextColor="#94a3b8"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        {/* Image Actions */}
                        <View className="w-full gap-y-3">
                            <Pressable
                                onPress={pickImage}
                                className="w-full bg-blue-600 dark:bg-blue-500 h-14 rounded-2xl flex-row items-center justify-center shadow-sm"
                            >
                                <Feather name="image" size={18} color="white" />
                                <Text className="text-white font-semibold ml-2 text-base">Upload from Gallery</Text>
                            </Pressable>
                        </View>
                    </View>

                </Animated.View>

                {/* Bottom Navigation */}
                <View className="px-6 py-4 pb-10 flex-row justify-between items-center w-full z-10">
                    <View className="flex-1 items-start">
                        {activeStep != 0 && (
                            <Pressable
                                onPress={() => goToPreviousStep()}
                                className="flex-row items-center p-2 -ml-2"
                                hitSlop={20}
                            >
                                <Feather name="arrow-left" size={18} color={isDark ? "#94a3b8" : "#64748b"} />
                                <Text className="text-slate-600 dark:text-slate-400 ml-2 font-medium text-base">Back</Text>
                            </Pressable>
                        )}
                    </View>

                    <Pressable
                        onPress={activeStep === 0 ? goToNextStep : completeProfile}
                        disabled={isLoading || (activeStep === 1 && !name.trim())}
                        className={`px-6 py-3.5 rounded-full flex-row items-center justify-center w-32 ${activeStep === 0
                            ? (userType ? 'bg-slate-900 dark:bg-white' : 'bg-slate-200 dark:bg-slate-700')
                            : (name.trim() ? 'bg-slate-900 dark:bg-white' : 'bg-slate-200 dark:bg-slate-700')
                            }`}
                        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={(activeStep === 0 ? userType : name.trim()) ? (isDark ? '#0f172a' : 'white') : '#94a3b8'} size="small" />
                        ) : (
                            <>
                                <Text className={`font-bold mr-2 text-base ${(activeStep === 0 ? userType : name.trim()) ? 'text-white dark:text-[#0f172a]' : 'text-slate-400'
                                    }`}>
                                    {activeStep === 0 ? "Next" : "Finish"}
                                </Text>
                                <Feather
                                    name={activeStep === 0 ? "arrow-right" : "check"}
                                    size={18}
                                    color={(activeStep === 0 ? userType : name.trim()) ? (isDark ? '#0f172a' : 'white') : (isDark ? '#94a3b8' : '#94a3b8')}
                                />
                            </>
                        )}
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
