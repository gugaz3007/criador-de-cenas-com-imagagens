
export interface ReferenceImage {
  id: string;
  data: string; // Base64
  mimeType: string;
}

export interface StoryScene {
  id: number;
  description: string;
  imageUrl?: string;
}

export enum AspectRatio {
  Widescreen = "16:9",
  Portrait = "9:16",
  Square = "1:1",
  Classic = "4:3",
  VerticalClassic = "3:4"
}
