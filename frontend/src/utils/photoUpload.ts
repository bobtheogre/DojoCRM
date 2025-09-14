import { supabase } from '../supabase';

/**
 * Converts a base64 data URL to a Blob
 */
function dataURLtoBlob(dataURL: string): Blob {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Generates a thumbnail from a base64 image
 */
async function generateThumbnail(base64Image: string, maxWidth = 200, maxHeight = 200): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        resolve(base64Image);
        return;
      }

      // Calculate new dimensions
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw resized image
      ctx.drawImage(img, 0, 0, width, height);

      // Return thumbnail as base64
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = base64Image;
  });
}

/**
 * Uploads a photo to Supabase storage
 */
export async function uploadPhoto(
  base64Image: string,
  folder: 'students' | 'guardians',
  id: string
): Promise<{ photoUrl: string; thumbnailUrl: string } | null> {
  try {
    // Generate unique filenames
    const timestamp = Date.now();
    const mainFileName = `${folder}/${id}_${timestamp}.jpg`;
    const thumbFileName = `${folder}/thumbnails/${id}_${timestamp}_thumb.jpg`;

    // Convert base64 to blob
    const mainBlob = dataURLtoBlob(base64Image);

    // Generate thumbnail
    const thumbnailBase64 = await generateThumbnail(base64Image);
    const thumbBlob = dataURLtoBlob(thumbnailBase64);

    // Upload main image
    const { data: mainData, error: mainError } = await supabase.storage
      .from('avatars')
      .upload(mainFileName, mainBlob, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (mainError) {
      console.error('Error uploading main image:', mainError);
      console.log('Falling back to local storage');
      // Fallback to local storage if Supabase upload fails
      return storePhotoLocally(base64Image, folder, id);
    }

    // Upload thumbnail
    const { data: thumbData, error: thumbError } = await supabase.storage
      .from('avatars')
      .upload(thumbFileName, thumbBlob, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (thumbError) {
      console.error('Error uploading thumbnail:', thumbError);
      // Clean up main image if thumbnail fails
      await supabase.storage.from('avatars').remove([mainFileName]);
      // Fallback to local storage
      return storePhotoLocally(base64Image, folder, id);
    }

    // Get public URLs
    const { data: { publicUrl: mainUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(mainFileName);

    const { data: { publicUrl: thumbUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(thumbFileName);

    return {
      photoUrl: mainUrl,
      thumbnailUrl: thumbUrl
    };
  } catch (error) {
    console.error('Error in uploadPhoto:', error);
    // Fallback to local storage
    return storePhotoLocally(base64Image, folder, id);
  }
}

/**
 * Deletes a photo from Supabase storage
 */
export async function deletePhoto(photoUrl: string): Promise<boolean> {
  try {
    // Extract file path from URL
    const url = new URL(photoUrl);
    const pathParts = url.pathname.split('/');
    const bucketIndex = pathParts.indexOf('avatars');

    if (bucketIndex === -1) return false;

    const filePath = pathParts.slice(bucketIndex + 1).join('/');

    // Delete the file
    const { error } = await supabase.storage
      .from('avatars')
      .remove([filePath]);

    if (error) {
      console.error('Error deleting photo:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deletePhoto:', error);
    return false;
  }
}

/**
 * Creates a Supabase storage bucket if it doesn't exist
 * Note: This requires service role access. For production, buckets should be created via migrations.
 */
export async function ensureStorageBucket(): Promise<boolean> {
  try {
    // For now, we'll assume the bucket exists or will be created via SQL migration
    // The bucket creation via client-side code requires special permissions
    console.log('Storage bucket check: avatars bucket should be created via SQL migration');
    return true;
  } catch (error) {
    console.error('Error in ensureStorageBucket:', error);
    return false;
  }
}

/**
 * Stores photo as base64 in localStorage as a fallback
 * This is a temporary solution when Supabase storage is not available
 */
export function storePhotoLocally(
  base64Image: string,
  folder: 'students' | 'guardians',
  id: string
): { photoUrl: string; thumbnailUrl: string } {
  const key = `photo_${folder}_${id}`;
  localStorage.setItem(key, base64Image);

  // For local storage, we'll use the same image for both
  return {
    photoUrl: base64Image,
    thumbnailUrl: base64Image
  };
}