import data from './placeholder-images.json';

export type ImagePlaceholder = {
  id: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: ImagePlaceholder[] = data.placeholderImages;

export const findImage = (id: string): ImagePlaceholder => {
  const image = PlaceHolderImages.find(img => img.id === id);
  if (!image) {
    // Generate a consistent seed based on the user ID to ensure same user always gets same image
    const seed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return { 
      id: 'default', 
      imageUrl: `https://picsum.photos/seed/${seed}/200/200`, 
      imageHint: 'user avatar', 
      description: 'Default user avatar' 
    };
  }
  return image;
};
