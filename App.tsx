
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ViewState, User, Diary, DiaryPage } from './types';
import { Layout } from './components/Layout';
import { DiaryList } from './pages/DiaryList';
import { DiaryDetail } from './pages/DiaryDetail';
import { CreatePage } from './pages/CreatePage';
import { ArrowLeft, Camera, Search, UserPlus, Copy, Check, X, ScanLine, Smartphone, Trash2, AlertTriangle, Edit3, Save, LogIn, UserCircle, Info, UserMinus } from 'lucide-react';

// Import Real Firestore Services
import { 
    signInWithGoogle, signInAsGuest, signOut, subscribeToAuth,
    subscribeToDiaries, subscribeToPages, subscribeToAllUsers,
    createDiary, createPage, addComment, toggleLike, addSticker,
    updateUserProfile, blockUser, reportContent, deleteAccount, joinDiary
} from './services/firestore';

// --- Login Screen ---
const LoginScreen = ({ onLogin }: { onLogin: () => void }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            await signInWithGoogle();
            onLogin();
        } catch (e: any) {
            console.error(e);
            let msg = e.message || 'Login failed';
            
            if (msg.includes('unauthorized domain') || msg.includes('auth/unauthorized-domain') || e.code === 'auth/unauthorized-domain') {
                 setError('網域未授權。請改用「訪客登入」或檢查 Firebase 設定。');
            } else {
                setError(msg);
            }
            setLoading(false);
        }
    };

    const handleGuestLogin = async () => {
        setLoading(true);
        setError('');
        try {
            await signInAsGuest();
            onLogin();
        } catch (e: any) {
            console.error(e);
            if (e.code === 'auth/operation-not-allowed') {
                setError('請去 Firebase Console -> Authentication -> Sign-in method 開啟 "Anonymous" (匿名) 登入。');
            } else {
                setError('訪客登入失敗，請檢查 Firebase 設定。');
            }
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-brand-light flex items-center justify-center p-6 relative overflow-hidden">
             {/* Background Blobs */}
             <div className="fixed top-[-10%] right-[-10%] w-[500px] h-[500px] bg-brand-green/10 rounded-full blur-3xl"></div>
             <div className="fixed bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-yellow/20 rounded-full blur-3xl"></div>

             <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-float w-full max-w-md text-center relative z-10 animate-slide-up">
                 <h1 className="text-4xl font-bold font-display text-brand-dark mb-2">Kizuna.</h1>
                 <p className="text-gray-400 mb-10">Your shared memories, kept warm.</p>

                 <div className="w-40 h-40 bg-gray-50 rounded-full mx-auto mb-10 flex items-center justify-center shadow-inner">
                     <span className="text-6xl">📖</span>
                 </div>

                 <button 
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full bg-brand-dark text-white font-bold py-4 rounded-full shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed mb-4"
                 >
                     {loading ? (
                         <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                     ) : (
                         <LogIn size={20} />
                     )}
                     Sign in with Google
                 </button>

                 <button 
                    onClick={handleGuestLogin}
                    disabled={loading}
                    className="w-full bg-gray-100 text-brand-dark font-bold py-4 rounded-full hover:bg-gray-200 transition-colors flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
                 >
                     {loading ? (
                        <span className="w-5 h-5 border-2 border-brand-dark/30 border-t-brand-dark rounded-full animate-spin"></span>
                     ) : (
                        <UserCircle size={20} />
                     )}
                     Continue as Guest
                 </button>

                 {error && (
                     <div className="mt-6 p-4 bg-red-50 text-red-500 text-xs rounded-2xl border border-red-100 text-left animate-shake">
                         <p className="font-bold mb-1">Error:</p>
                         {error}
                     </div>
                 )}

                 <p className="mt-8 text-xs text-gray-400">
                     By continuing, you agree to our <a href="#" className="underline">Terms</a> and <a href="#" className="underline">Privacy Policy</a>.
                 </p>
             </div>
        </div>
    );
};

// --- Invite Modal ---
const InviteModal = ({ isOpen, onClose, onSearch, users, currentUserId }: { isOpen: boolean, onClose: () => void, onSearch: (q: string) => void, users: User[], currentUserId: string }) => {
    const [mode, setMode] = useState<'SEARCH' | 'QR'>('SEARCH');
    const [searchQ, setSearchQ] = useState('');
    const [simulatedResults, setSimulatedResults] = useState<User[]>([]);
    const [scanning, setScanning] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Filter users based on search
    useEffect(() => {
        if (!searchQ.trim()) {
            setSimulatedResults([]);
            return;
        }
        const timer = setTimeout(() => {
            const results = users.filter(u => 
                u.id !== currentUserId && 
                u.name.toLowerCase().includes(searchQ.toLowerCase())
            );
            setSimulatedResults(results);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQ, users, currentUserId]);

    // Camera Logic
    useEffect(() => {
        let stream: MediaStream | null = null;
        
        if (scanning && mode === 'QR') {
            const startCamera = async () => {
                try {
                    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.play();
                    }
                    
                    // Simulation: "Find" a user after 3 seconds
                    setTimeout(() => {
                       // In a real app, you would use a QR decoder library here
                       // const code = jsQR(...)
                       alert('Simulated QR Scan: Found User!');
                       stopCamera();
                       setScanning(false);
                    }, 3000);

                } catch (err) {
                    console.error("Camera error:", err);
                    alert("Unable to access camera. Please allow permissions.");
                    setScanning(false);
                }
            };
            startCamera();
        }

        const stopCamera = () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };

        return () => {
            stopCamera();
        };
    }, [scanning, mode]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white rounded-[2.5rem] p-6 w-full max-w-sm relative z-10 shadow-2xl animate-slide-up h-[500px] flex flex-col">
                <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>

                <h3 className="text-xl font-bold text-brand-dark mb-6 text-center">Add New Friend</h3>

                {/* Tabs */}
                <div className="flex bg-gray-100 p-1 rounded-full mb-6 shrink-0">
                    <button 
                        onClick={() => setMode('SEARCH')}
                        className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${mode === 'SEARCH' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
                    >
                        Search ID
                    </button>
                    <button 
                        onClick={() => setMode('QR')}
                        className={`flex-1 py-2 rounded-full text-sm font-bold transition-all ${mode === 'QR' ? 'bg-white shadow text-brand-dark' : 'text-gray-400'}`}
                    >
                        Scan QR
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto relative">
                    {mode === 'SEARCH' ? (
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input 
                                    type="text" 
                                    placeholder="Enter Name or ID" 
                                    value={searchQ}
                                    onChange={(e) => setSearchQ(e.target.value)}
                                    className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-green/20 font-bold text-brand-dark"
                                />
                            </div>
                            
                            {searchQ && simulatedResults.length === 0 && (
                                <p className="text-center text-gray-400 text-sm mt-4">No users found.</p>
                            )}

                            <div className="space-y-2">
                                {simulatedResults.map(u => (
                                    <div key={u.id} className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
                                        <img src={u.avatar} className="w-10 h-10 rounded-full bg-gray-200" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-brand-dark truncate">{u.name}</p>
                                            <p className="text-xs text-gray-400 truncate">ID: {u.id}</p>
                                        </div>
                                        <button className="bg-brand-dark text-white p-2 rounded-full shadow-md hover:bg-gray-800">
                                            <UserPlus size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center h-full">
                             {/* Camera View */}
                             <div className="w-full aspect-square bg-black rounded-3xl overflow-hidden relative mb-4">
                                {scanning ? (
                                    <>
                                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted></video>
                                        <div className="absolute inset-0 border-2 border-white/50 m-8 rounded-2xl pointer-events-none"></div>
                                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]"></div>
                                        <div className="absolute top-4 left-0 right-0 text-center">
                                            <span className="bg-black/50 text-white text-[10px] px-2 py-1 rounded">SIMULATION MODE</span>
                                        </div>
                                    </>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                                        <Camera size={48} className="mb-2 opacity-50" />
                                        <p className="text-xs">Camera is off</p>
                                    </div>
                                )}
                             </div>

                             {!scanning ? (
                                 <button 
                                    onClick={() => setScanning(true)}
                                    className="w-full py-4 bg-brand-green text-white rounded-2xl font-bold shadow-lg hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                                 >
                                     <ScanLine /> Start Scanner
                                 </button>
                             ) : (
                                 <p className="text-xs text-center text-gray-400 max-w-[80%]">
                                     Point camera at a friend's QR Code.
                                     <br/><span className="text-[10px] opacity-70">(TODO: Integrate jsQR for real decoding)</span>
                                 </p>
                             )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// --- Create Diary Form ---
const CreateDiaryForm = ({ onSubmit, onCancel, users, currentUserId }: { onSubmit: (title: string, desc: string, participants: string[]) => void, onCancel: () => void, users: User[], currentUserId: string }) => {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    // For demo, just simple selection. In real app, complex friend picker.
    const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

    const toggleFriend = (id: string) => {
        if (selectedFriends.includes(id)) {
            setSelectedFriends(prev => prev.filter(uid => uid !== id));
        } else {
            setSelectedFriends(prev => [...prev, id]);
        }
    }

    return (
        <div className="flex flex-col h-full items-center justify-center p-4 animate-slide-up">
            <div className="w-full max-w-lg md:max-w-3xl bg-white rounded-[3rem] p-6 md:p-12 shadow-soft relative border border-white">
                <button onClick={onCancel} className="absolute top-8 right-8 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                    <X size={20} />
                </button>
                
                <h2 className="text-2xl md:text-3xl font-bold text-brand-dark mb-1 font-display">New Diary</h2>
                <p className="text-gray-400 mb-8 md:mb-10 text-sm md:text-base">Start a new journey with friends.</p>

                <div className="space-y-6">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-4">Diary Title</label>
                        <input 
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g., Summer 2024"
                            className="w-full bg-gray-50 rounded-[1.5rem] px-6 py-4 md:py-5 font-bold text-brand-dark text-lg focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-all placeholder-gray-300"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-4">Description</label>
                        <textarea 
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            placeholder="What is this diary about?"
                            className="w-full bg-gray-50 rounded-[1.5rem] px-6 py-4 font-medium text-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-all placeholder-gray-300 h-24 resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-4">Invite Friends</label>
                        <div className="flex gap-3 overflow-x-auto pb-2 pl-2 -ml-2 scrollbar-hide">
                            {users.map(u => (
                                <button 
                                    key={u.id}
                                    onClick={() => toggleFriend(u.id)}
                                    className={`shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${selectedFriends.includes(u.id) ? 'border-brand-green bg-green-50' : 'border-transparent bg-gray-50 hover:bg-gray-100'}`}
                                >
                                    <div className="relative">
                                        <img src={u.avatar} className="w-12 h-12 rounded-full object-cover" />
                                        {selectedFriends.includes(u.id) && (
                                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-brand-green text-white rounded-full flex items-center justify-center border-2 border-white">
                                                <Check size={10} strokeWidth={4} />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs font-bold text-gray-600 max-w-[60px] truncate">{u.name}</span>
                                </button>
                            ))}
                            {users.length === 0 && <p className="text-sm text-gray-400 pl-2">No friends yet.</p>}
                        </div>
                    </div>
                </div>

                <div className="mt-10 md:mt-12">
                    <button 
                        onClick={() => onSubmit(title, desc, selectedFriends)}
                        disabled={!title.trim()}
                        className={`w-full py-4 md:py-5 rounded-full font-bold text-lg shadow-lg transition-all ${
                            title.trim() 
                            ? 'bg-brand-dark text-white hover:scale-[1.02] hover:shadow-xl' 
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                    >
                        Create Diary
                    </button>
                </div>
            </div>
        </div>
    )
}

// --- Friends List ---
const FriendsList = ({ users, currentUser, onInviteClick, onViewProfile }: { users: User[], currentUser: User, onInviteClick: () => void, onViewProfile: (uid: string) => void }) => {
    // Filter out myself and blocked users
    const friendList = users.filter(u => u.id !== currentUser.id && !currentUser.blockedUserIds.includes(u.id));

    return (
        <div className="animate-fade-in pb-10">
            <h2 className="text-3xl font-bold text-brand-dark font-display mb-8">Friends</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Invite Card */}
                <div 
                    onClick={onInviteClick}
                    className="bg-brand-dark text-white p-6 rounded-[2rem] flex items-center gap-4 shadow-float cursor-pointer hover:scale-[1.02] transition-transform"
                >
                    <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center">
                        <UserPlus size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg">Add New Friend</h3>
                        <p className="text-gray-400 text-sm">Scan QR or Search ID</p>
                    </div>
                </div>

                {friendList.map(friend => (
                    <div 
                        key={friend.id} 
                        onClick={() => onViewProfile(friend.id)}
                        className="bg-white p-5 rounded-[2rem] flex items-center gap-4 shadow-soft hover:shadow-float cursor-pointer transition-all border border-transparent hover:border-gray-100"
                    >
                        <img src={friend.avatar} className="w-14 h-14 rounded-full bg-gray-200 object-cover" />
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-brand-dark truncate">{friend.name}</h3>
                            <p className="text-gray-400 text-xs truncate">{friend.bio || 'No bio yet.'}</p>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-brand-green hover:text-white transition-colors">
                            <ArrowLeft size={18} className="rotate-180" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}

// --- Profile View ---
const ProfileView = ({ user, isMe, onBack, onSave, onLogout, onDelete, onBlock }: { 
    user: User, 
    isMe: boolean, 
    onBack: () => void, 
    onSave: (name: string, bio: string, avatar: string) => void,
    onLogout?: () => void,
    onDelete?: () => void,
    onBlock?: (uid: string) => void
}) => {
    const [editMode, setEditMode] = useState(false);
    const [name, setName] = useState(user.name);
    const [bio, setBio] = useState(user.bio || '');
    const [avatar, setAvatar] = useState(user.avatar);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showBlockConfirm, setShowBlockConfirm] = useState(false);

    const handleSave = () => {
        onSave(name, bio, avatar);
        setEditMode(false);
    };

    const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="max-w-xl mx-auto animate-fade-in pb-10">
            <div className="flex items-center justify-between mb-8">
                <button onClick={onBack} className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-500 hover:text-brand-dark transition-colors">
                    <ArrowLeft size={20} />
                </button>
                {isMe && (
                    <div className="flex gap-2">
                        {editMode ? (
                            <button onClick={handleSave} className="bg-brand-green text-white px-5 py-2 rounded-full font-bold text-sm shadow-lg hover:bg-green-600 transition-colors flex items-center gap-2">
                                <Save size={16} /> Save
                            </button>
                        ) : (
                            <>
                                <button onClick={onLogout} className="bg-gray-200 text-gray-600 px-4 py-2 rounded-full font-bold text-sm hover:bg-gray-300 transition-colors">
                                    Log out
                                </button>
                                <button onClick={() => setEditMode(true)} className="bg-brand-dark text-white px-5 py-2 rounded-full font-bold text-sm shadow-lg hover:bg-gray-800 transition-colors flex items-center gap-2">
                                    <Edit3 size={16} /> Edit
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            <div className="bg-white rounded-[3rem] p-8 shadow-soft text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-brand-green/10 to-transparent"></div>
                
                <div className="relative mb-6 inline-block">
                    <div className="w-32 h-32 rounded-full p-1 bg-white shadow-lg mx-auto overflow-hidden">
                         <img src={avatar} alt={name} className="w-full h-full rounded-full object-cover bg-gray-100" />
                    </div>
                    {editMode && (
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 w-10 h-10 bg-brand-dark text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer"
                        >
                            <Camera size={18} />
                        </button>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleAvatarUpload}
                    />
                </div>

                {editMode ? (
                    <div className="space-y-4 max-w-sm mx-auto">
                        <input 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full text-center text-2xl font-bold text-brand-dark border-b-2 border-brand-green/20 focus:border-brand-green outline-none py-2 bg-transparent"
                            placeholder="Your Name"
                        />
                        <textarea 
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full text-center text-gray-500 border-2 border-gray-100 rounded-2xl p-3 focus:border-brand-green/30 outline-none bg-gray-50 h-24 resize-none"
                            placeholder="Write a short bio..."
                        />
                    </div>
                ) : (
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-brand-dark mb-2">{name}</h2>
                        <p className="text-gray-500 max-w-xs mx-auto leading-relaxed">{bio || "This user hasn't written a bio yet."}</p>
                    </div>
                )}

                {!editMode && (
                    <div className="grid grid-cols-2 gap-4 mt-8">
                        <div className="bg-gray-50 rounded-2xl p-4">
                            <span className="block text-2xl font-bold text-brand-dark">--</span>
                            <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Diaries</span>
                        </div>
                        <div className="bg-gray-50 rounded-2xl p-4">
                             <span className="block text-2xl font-bold text-brand-dark">--</span>
                            <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Friends</span>
                        </div>
                    </div>
                )}
                
                {/* QR Code Tab for Profile */}
                {!editMode && (
                    <div className="mt-8 pt-8 border-t border-gray-100">
                         <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">My QR Code</h3>
                         <div className="bg-white p-4 rounded-3xl inline-block border-2 border-dashed border-gray-200">
                             <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent('kizuna://user/' + user.id)}`} 
                                alt="User QR" 
                                className="w-32 h-32 rounded-lg opacity-90"
                             />
                         </div>
                         <p className="text-xs text-gray-300 mt-2">Scan to add me</p>
                    </div>
                )}

                {/* DELETE ACCOUNT BUTTON - COMPLIANCE */}
                {isMe && editMode && (
                    <div className="mt-12 border-t border-gray-100 pt-8">
                        {!showDeleteConfirm ? (
                            <button 
                                onClick={() => setShowDeleteConfirm(true)}
                                className="text-red-400 text-sm font-bold hover:text-red-600 flex items-center justify-center gap-2 mx-auto"
                            >
                                <Trash2 size={16} /> Delete Account
                            </button>
                        ) : (
                            <div className="bg-red-50 p-4 rounded-2xl animate-fade-in">
                                <p className="text-red-600 font-bold text-sm mb-2">Are you sure? This cannot be undone.</p>
                                <div className="flex gap-2 justify-center">
                                    <button 
                                        onClick={() => setShowDeleteConfirm(false)}
                                        className="bg-white text-gray-600 px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={onDelete}
                                        className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-red-600"
                                    >
                                        Yes, Delete
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* REMOVE FRIEND (BLOCK) - For other users */}
                {!isMe && (
                     <div className="mt-8 border-t border-gray-100 pt-8">
                        {!showBlockConfirm ? (
                             <button 
                                onClick={() => setShowBlockConfirm(true)}
                                className="text-red-400 text-sm font-bold hover:text-red-600 flex items-center justify-center gap-2 mx-auto hover:bg-red-50 px-4 py-2 rounded-full transition-colors"
                            >
                                <UserMinus size={16} /> Remove Friend
                            </button>
                        ) : (
                             <div className="bg-red-50 p-4 rounded-2xl animate-fade-in">
                                <p className="text-red-600 font-bold text-sm mb-2">Remove this friend?</p>
                                <p className="text-red-400 text-xs mb-3">They will be hidden from your lists.</p>
                                <div className="flex gap-2 justify-center">
                                    <button 
                                        onClick={() => setShowBlockConfirm(false)}
                                        className="bg-white text-gray-600 px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={() => {
                                            onBlock?.(user.id);
                                            setShowBlockConfirm(false);
                                            onBack(); // Go back to friend list
                                        }}
                                        className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-red-600"
                                    >
                                        Yes, Remove
                                    </button>
                                </div>
                            </div>
                        )}
                     </div>
                )}
            </div>
        </div>
    )
}

// --- Main App Component ---
export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Data State (Real Firestore Data)
  const [users, setUsers] = useState<Record<string, User>>({});
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [currentView, setCurrentView] = useState<ViewState>('DIARY_LIST');
  const [selectedDiaryId, setSelectedDiaryId] = useState<string | null>(null);
  const [currentPages, setCurrentPages] = useState<DiaryPage[]>([]);
  
  // Navigation State
  const [profileViewUserId, setProfileViewUserId] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);

  // --- Realtime Subscriptions ---

  // 1. Auth Listener
  useEffect(() => {
      const unsubscribe = subscribeToAuth((user) => {
          setCurrentUser(user);
          setAuthLoading(false);
      });
      return () => unsubscribe();
  }, []);

  // 2. Users Listener (Subscribe to all users for simplicity in this demo)
  useEffect(() => {
      const unsubscribe = subscribeToAllUsers((usersMap) => {
          setUsers(usersMap);
      });
      return () => unsubscribe();
  }, []);

  // 3. Diaries Listener (Only when logged in)
  useEffect(() => {
      if (!currentUser) {
          setDiaries([]);
          return;
      }
      const unsubscribe = subscribeToDiaries(currentUser.id, (fetchedDiaries) => {
          setDiaries(fetchedDiaries);
      });
      return () => unsubscribe();
  }, [currentUser]);

  // 4. Pages Listener (When a diary is selected)
  useEffect(() => {
      if (!selectedDiaryId) {
          setCurrentPages([]);
          return;
      }
      const unsubscribe = subscribeToPages(selectedDiaryId, (fetchedPages) => {
          setCurrentPages(fetchedPages);
      });
      return () => unsubscribe();
  }, [selectedDiaryId]);

  // --- Actions ---

  const handleCreateDiary = async (title: string, desc: string, participants: string[]) => {
    if (!currentUser) return;
    try {
        const newDiary = await createDiary(title, desc, currentUser.id);
        // Note: We don't need to manually update state, the subscription will catch it
        setSelectedDiaryId(newDiary.id);
        setCurrentView('DIARY_DETAIL');
    } catch (e: any) {
        alert("Error creating diary: " + e.message);
    }
  };

  const handleCreatePage = async (text: string, imageUrl?: string) => {
    if (selectedDiaryId && currentUser) {
      try {
          await createPage(selectedDiaryId, {
            diaryId: selectedDiaryId,
            authorId: currentUser.id,
            text,
            imageUrl,
            createdAt: Date.now(),
            comments: [],
            likes: [],
            stickers: []
          });
          setCurrentView('DIARY_DETAIL');
      } catch (e: any) {
          alert("Error posting page: " + e.message + "\n(Check Firestore Rules)");
      }
    }
  };

  const handleAddComment = async (pageId: string, text: string) => {
    if (!currentUser || !selectedDiaryId) return;
    await addComment(selectedDiaryId, pageId, {
        id: `c-${Date.now()}`, // Temporary ID, Firestore generates real one if structured differently but this works for array
        pageId,
        authorId: currentUser.id,
        text,
        createdAt: Date.now()
    });
  };

  const handleToggleLike = async (pageId: string) => {
      if (!currentUser || !selectedDiaryId) return;
      const page = currentPages.find(p => p.id === pageId);
      if (page) {
          await toggleLike(selectedDiaryId, pageId, currentUser.id, page.likes);
      }
  };

  const handleAddSticker = async (pageId: string, sticker: string) => {
      if (!currentUser || !selectedDiaryId) return;
      await addSticker(selectedDiaryId, pageId, { userId: currentUser.id, sticker });
  };

  const handleUpdateProfile = async (name: string, bio: string, avatar: string) => {
      if (!currentUser) return;
      try {
          await updateUserProfile(currentUser.id, { name, bio, avatar });
          // Optimistic update locally not strictly needed due to subscription, but feels faster
      } catch (e: any) {
          alert("Update failed. " + e.message);
      }
  };

  const handleReport = async (contentId: string, type: 'diary_page' | 'comment', reason: string) => {
      reportContent(contentId, type, reason);
      // In real app, maybe hide the content locally
  };

  const handleBlock = async (userId: string) => {
      if (!currentUser) return;
      await blockUser(currentUser.id, userId);
  };

  const handleDeleteAccount = async () => {
      if (!currentUser) return;
      try {
          await deleteAccount(currentUser.id);
          // Auth listener will handle sign out
      } catch (e: any) {
          alert("Delete failed: " + e.message);
      }
  };

  // --- Render Helpers ---

  if (authLoading) {
      return (
          <div className="min-h-screen bg-brand-light flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-green"></div>
          </div>
      );
  }

  if (!currentUser) {
      return <LoginScreen onLogin={() => {}} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case 'DIARY_LIST':
        return (
          <DiaryList 
            diaries={diaries} 
            onSelectDiary={(id) => { setSelectedDiaryId(id); setCurrentView('DIARY_DETAIL'); }}
            onCreateNew={() => setCurrentView('CREATE_DIARY')}
          />
        );
      case 'DIARY_DETAIL':
        const currentDiary = diaries.find(d => d.id === selectedDiaryId);
        if (!currentDiary) return <div>Diary not found</div>;
        return (
          <DiaryDetail 
            diary={currentDiary}
            pages={currentPages}
            users={users}
            currentUser={currentUser}
            onBack={() => setCurrentView('DIARY_LIST')}
            onAddPage={() => setCurrentView('CREATE_PAGE')}
            onAddComment={handleAddComment}
            onToggleLike={handleToggleLike}
            onAddSticker={handleAddSticker}
            onReport={handleReport}
            onBlock={handleBlock}
          />
        );
      case 'CREATE_DIARY':
        return (
          <CreateDiaryForm 
            onSubmit={handleCreateDiary}
            onCancel={() => setCurrentView('DIARY_LIST')}
            users={(Object.values(users) as User[]).filter(u => u.id !== currentUser.id)} // Pass all other users
            currentUserId={currentUser.id}
          />
        );
      case 'CREATE_PAGE':
        return (
          <CreatePage 
            onBack={() => setCurrentView('DIARY_DETAIL')}
            onSubmit={handleCreatePage}
          />
        );
      case 'FRIENDS':
        return (
            <FriendsList 
                users={Object.values(users)} 
                currentUser={currentUser}
                onInviteClick={() => setShowInviteModal(true)}
                onViewProfile={(uid) => { setProfileViewUserId(uid); setCurrentView('PROFILE'); }}
            />
        );
      case 'PROFILE':
          const targetUser = profileViewUserId === currentUser.id ? currentUser : users[profileViewUserId || ''] || currentUser;
          return (
              <ProfileView 
                  user={targetUser}
                  isMe={targetUser.id === currentUser.id}
                  onBack={() => {
                      if (profileViewUserId === currentUser.id) {
                          setCurrentView('DIARY_LIST'); // Back from My Profile -> Home
                      } else {
                          setCurrentView('FRIENDS'); // Back from Friend Profile -> Friends List
                      }
                  }}
                  onSave={handleUpdateProfile}
                  onLogout={() => signOut()}
                  onDelete={handleDeleteAccount}
                  onBlock={handleBlock}
              />
          );
      default:
        return <div>Not found</div>;
    }
  };

  return (
    <Layout 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        currentUser={currentUser}
        onProfileClick={() => { setProfileViewUserId(currentUser.id); setCurrentView('PROFILE'); }}
    >
      {renderContent()}
      
      {/* Global Friends Invite Modal (accessible from Friends Tab) */}
      <InviteModal 
          isOpen={showInviteModal} 
          onClose={() => setShowInviteModal(false)}
          onSearch={(q) => console.log('Searching', q)}
          users={Object.values(users)}
          currentUserId={currentUser.id}
      />
    </Layout>
  );
}
