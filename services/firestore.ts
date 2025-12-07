
import { 
  collection, doc, setDoc, addDoc, updateDoc, 
  onSnapshot, query, where, orderBy, getDoc, arrayUnion, arrayRemove,
  serverTimestamp, getDocs
} from "firebase/firestore";
import { 
  signInWithPopup, GoogleAuthProvider, signOut as firebaseSignOut, 
  onAuthStateChanged, User as FirebaseUser, signInAnonymously
} from "firebase/auth";
// 移除 Storage 相關引用，因為我們改用直接存 Base64
import { auth, db } from "./firebase";
import { User, Diary, DiaryPage, Comment } from "../types";

// --- Auth ---

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    await createUserProfileIfNeeded(user);
    return user;
  } catch (error) {
    console.error("Login failed", error);
    throw error;
  }
};

export const signInAsGuest = async () => {
    try {
        const result = await signInAnonymously(auth);
        const user = result.user;
        await createUserProfileIfNeeded(user);
        return user;
    } catch (error) {
        console.error("Guest login failed", error);
        throw error;
    }
};

// Helper to create user doc if missing
const createUserProfileIfNeeded = async (user: FirebaseUser) => {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      const newUser: User = {
        id: user.uid,
        name: user.displayName || `Guest ${user.uid.slice(0,4)}`,
        avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
        bio: user.isAnonymous ? "Just passing through..." : "Hello, I'm new here!",
        blockedUserIds: []
      };
      await setDoc(userRef, newUser);
    }
}

export const signOut = () => firebaseSignOut(auth);

export const subscribeToAuth = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      // Fetch full user profile from Firestore
      const userRef = doc(db, "users", firebaseUser.uid);
      // We subscribe to the user doc to get real-time updates on profile/blocks
      const unsubscribe = onSnapshot(userRef, (doc) => {
          if (doc.exists()) {
              callback(doc.data() as User);
          } else {
             // Fallback if doc missing
             callback({
                 id: firebaseUser.uid,
                 name: firebaseUser.displayName || 'Guest',
                 avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firebaseUser.uid}`,
                 blockedUserIds: []
             });
          }
      });
      return unsubscribe;
    } else {
      callback(null);
    }
  });
};

// --- Users ---

export const subscribeToAllUsers = (callback: (users: Record<string, User>) => void) => {
    // For a small app, listening to the whole users collection is fine.
    // For production scaling, you'd want to search/query instead.
    const q = query(collection(db, "users"));
    return onSnapshot(q, (snapshot) => {
        const users: Record<string, User> = {};
        snapshot.forEach(doc => {
            users[doc.id] = doc.data() as User;
        });
        callback(users);
    });
};

export const updateUserProfile = async (userId: string, data: Partial<User>) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, data);
};

export const blockUser = async (currentUserId: string, targetUserId: string) => {
    const userRef = doc(db, "users", currentUserId);
    await updateDoc(userRef, {
        blockedUserIds: arrayUnion(targetUserId)
    });
};

export const deleteAccount = async (userId: string) => {
    await signOut();
};

// --- Diaries ---

export const subscribeToDiaries = (userId: string, callback: (diaries: Diary[]) => void) => {
    const q = query(
        collection(db, "diaries"), 
        where("participantIds", "array-contains", userId)
    );
    return onSnapshot(q, (snapshot) => {
        const diaries: Diary[] = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            diaries.push({ ...data, id: doc.id } as Diary);
        });
        callback(diaries);
    });
};

export const createDiary = async (title: string, description: string, ownerId: string) => {
    const newDiary = {
        title,
        description,
        ownerId,
        participantIds: [ownerId],
        pageIds: [], 
        createdAt: Date.now(),
        isPrivate: true
    };
    const docRef = await addDoc(collection(db, "diaries"), newDiary);
    return { ...newDiary, id: docRef.id };
};

export const joinDiary = async (diaryId: string, userId: string) => {
    const diaryRef = doc(db, "diaries", diaryId);
    const diarySnap = await getDoc(diaryRef);
    
    if (diarySnap.exists()) {
        const data = diarySnap.data();
        if (!data.participantIds.includes(userId)) {
             await updateDoc(diaryRef, {
                 participantIds: arrayUnion(userId)
             });
        }
        return true;
    }
    return false;
};

// --- Pages ---

export const subscribeToPages = (diaryId: string, callback: (pages: DiaryPage[]) => void) => {
    const q = query(
        collection(db, "diaries", diaryId, "pages"),
        orderBy("createdAt", "desc")
    );
    return onSnapshot(q, (snapshot) => {
        const pages: DiaryPage[] = [];
        snapshot.forEach(doc => {
            pages.push({ ...doc.data(), id: doc.id } as DiaryPage);
        });
        callback(pages);
    });
};

export const createPage = async (diaryId: string, pageData: Omit<DiaryPage, 'id'>) => {
    // 【強制 Base64 模式】
    // 我們完全繞過 Storage，直接把圖片當作文字存。
    // 這對手繪圖 (Drawing) 非常有效，對照片也適用（只要不是幾十 MB 的大圖）。
    
    let imageUrl = pageData.imageUrl;
    
    // 檢查圖片大小 (如果大於 1MB，Firestore 可能會拒絕)
    if (imageUrl && imageUrl.length > 1048487) { 
        // 簡單警告，但還是嘗試存存看
        console.warn("Image might be too large for direct storage.");
    }

    const finalPageData = {
        ...pageData,
        imageUrl: imageUrl || null, // 直接存 Base64 字串
        comments: [],
        likes: [],
        stickers: []
    };

    const pagesCol = collection(db, "diaries", diaryId, "pages");
    
    try {
        await addDoc(pagesCol, finalPageData);
        console.log("Create page success (Direct Base64)");
    } catch (error: any) {
        console.error("Create page failed:", error);
        if (error.code === 'resource-exhausted' || error.message.includes('too large')) {
             throw new Error("圖片檔案太大，無法儲存。請嘗試只傳送文字或手繪圖。");
        }
        throw new Error("發佈失敗，請檢查網路連線。" + error.message);
    }
};

// --- Interactions ---

export const addComment = async (diaryId: string, pageId: string, comment: Comment) => {
    const pageRef = doc(db, "diaries", diaryId, "pages", pageId);
    await updateDoc(pageRef, {
        comments: arrayUnion(comment)
    });
};

export const toggleLike = async (diaryId: string, pageId: string, userId: string, currentLikes: string[]) => {
    const pageRef = doc(db, "diaries", diaryId, "pages", pageId);
    if (currentLikes.includes(userId)) {
        await updateDoc(pageRef, { likes: arrayRemove(userId) });
    } else {
        await updateDoc(pageRef, { likes: arrayUnion(userId) });
    }
};

export const addSticker = async (diaryId: string, pageId: string, sticker: {userId: string, sticker: string}) => {
    const pageRef = doc(db, "diaries", diaryId, "pages", pageId);
    await updateDoc(pageRef, {
        stickers: arrayUnion(sticker)
    });
};

export const reportContent = (contentId: string, type: string, reason: string) => {
    const reportsCol = collection(db, "reports");
    addDoc(reportsCol, {
        contentId,
        type,
        reason,
        reportedAt: serverTimestamp()
    });
};
