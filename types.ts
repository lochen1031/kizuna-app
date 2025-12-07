
export interface User {
  id: string;
  name: string;
  avatar: string;
  bio?: string;
  blockedUserIds: string[];
}

export interface Comment {
  id: string;
  pageId: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export interface DiaryPage {
  id: string;
  diaryId: string;
  authorId: string;
  text: string;
  imageUrl?: string | null;
  mood?: string;
  weather?: string;
  createdAt: number;
  comments: Comment[];
  likes: string[];
  stickers: { userId: string; sticker: string }[];
}

export interface Diary {
  id: string;
  title: string;
  ownerId: string;
  description: string;
  coverImage?: string;
  participantIds: string[];
  pageIds: string[]; // Kept for type compatibility, though Firestore uses subcollections
  createdAt: number;
  isPrivate: boolean;
}

export type ViewState = 'DIARY_LIST' | 'DIARY_DETAIL' | 'CREATE_DIARY' | 'CREATE_PAGE' | 'FRIENDS' | 'PROFILE';
