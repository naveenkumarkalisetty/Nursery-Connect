import storage from '@react-native-firebase/storage';

/**
 * Uploads an image to Firebase Storage and returns the download URL.
 * @param uri Local file URI (from image picker)
 * @param path Storage path (e.g., 'listings/user123/plant_timestamp.jpg')
 */
export async function uploadImageAsync(uri: string, path: string): Promise<string | null> {
    try {
        const reference = storage().ref(path);
        await reference.putFile(uri);
        const downloadUrl = await reference.getDownloadURL();
        return downloadUrl;
    } catch (error) {
        console.error('Error uploading image to Firebase Storage:', error);
        return null;
    }
}

/**
 * Uploads multiple images to Firebase Storage.
 * @param uris Array of local file URIs
 * @param basePath Prefix for storage path (e.g., 'listings/user123/')
 */
export async function uploadMultipleImagesAsync(uris: string[], basePath: string): Promise<string[]> {
    const uploadPromises = uris.map((uri, index) => {
        const fileName = `${Date.now()}_${index}.jpg`;
        const path = `${basePath}${fileName}`;
        return uploadImageAsync(uri, path);
    });

    const results = await Promise.all(uploadPromises);
    return results.filter((url): url is string => url !== null);
}
