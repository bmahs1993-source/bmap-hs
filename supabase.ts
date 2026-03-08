
import { createClient } from '@supabase/supabase-js';

// Default Supabase credentials
const DEFAULT_URL = 'https://owwxlujukgdzwdikdueg.supabase.co';
const DEFAULT_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im93d3hsdWp1a2dkendkaWtkdWVnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzExNzQwMTUsImV4cCI6MjA4Njc1MDAxNX0.7tkdhvHbSpTwuwsvK24XZyXfYfUV8dftQ6QFav_Rn1o';

// Get credentials from localStorage or use defaults
const getSupabaseConfig = () => {
  const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('CUSTOM_SUPABASE_URL') : null;
  const storedKey = typeof window !== 'undefined' ? localStorage.getItem('CUSTOM_SUPABASE_KEY') : null;
  return {
    url: storedUrl || DEFAULT_URL,
    key: storedKey || DEFAULT_KEY
  };
};

const config = getSupabaseConfig();
export const supabase = createClient(config.url, config.key);

/**
 * Aggressive Image Compression using Canvas
 */
const compressImage = async (file: File, folder: string): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Extreme dimension limits
        // Logos should be small, general images should be medium
        const isLogo = folder.toLowerCase().includes('logo') || file.name.toLowerCase().includes('logo');
        const MAX_DIM = isLogo ? 400 : 800; 
        
        if (width > height) {
          if (width > MAX_DIM) {
            height *= MAX_DIM / width;
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width *= MAX_DIM / height;
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Use high quality interpolation but low output quality
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
        }
        
        // Extreme quality reduction (0.1 - 0.2 is very high compression)
        const quality = isLogo ? 0.3 : 0.15; 
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              console.log(`[Compression] Original: ${file.size} bytes, Compressed: ${blob.size} bytes`);
              resolve(blob);
            } else {
              reject(new Error('Canvas toBlob failed'));
            }
          },
          'image/jpeg',
          quality
        );
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

/**
 * Utility to upload files to Supabase Storage with extreme compression.
 */
export const uploadFile = async (file: File | Blob, folder: string = 'uploads'): Promise<string | null> => {
  try {
    const isFile = file instanceof File;
    let uploadData: File | Blob = file;
    let fileExt = isFile ? file.name.split('.').pop() : 'png';
    let mimeType = isFile ? file.type : (file.type || 'image/png');

    // Extreme Compression for Images (excluding GIFs as they break with canvas)
    if (isFile && file.type.startsWith('image/') && file.type !== 'image/gif') {
      try {
        uploadData = await compressImage(file, folder);
        fileExt = 'jpg'; // Standardize on JPG for best compression
        mimeType = 'image/jpeg';
      } catch (e) {
        console.warn('Compression failed, uploading original', e);
      }
    }
    
    // Note: PDF and APK are already compressed formats. 
    // Browser-side "extreme" compression for these requires heavy libraries 
    // that often increase bundle size more than they save in storage.
    
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('school-assets')
      .upload(filePath, uploadData, {
        cacheControl: '3600',
        upsert: false,
        contentType: mimeType
      });

    if (uploadError) {
      console.error('[Supabase Upload Error]', uploadError.message);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from('school-assets')
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || null;
  } catch (error) {
    console.error('[Supabase Exception]', error);
    return null;
  }
};
