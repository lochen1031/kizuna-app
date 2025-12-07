
import React, { useState } from 'react';
import { Diary, DiaryPage, User } from '../types';
import { ArrowLeft, PenTool, MessageCircle, Heart, Smile, UserPlus, QrCode, X, Copy, Check, MoreVertical, Flag, Ban, AlertTriangle } from 'lucide-react';

interface DiaryDetailProps {
  diary: Diary;
  pages: DiaryPage[];
  users: Record<string, User>;
  currentUser: User;
  onBack: () => void;
  onAddPage: () => void;
  onAddComment: (pageId: string, text: string) => void;
  onToggleLike: (pageId: string) => void;
  onAddSticker: (pageId: string, sticker: string) => void;
  onReport: (contentId: string, type: 'diary_page' | 'comment', reason: string) => void;
  onBlock: (userId: string) => void;
}

export const DiaryDetail: React.FC<DiaryDetailProps> = ({ 
  diary, pages, users, currentUser, onBack, onAddPage, onAddComment, onToggleLike, onAddSticker, onReport, onBlock
}) => {
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Compliance Modals State
  const [reportModalOpen, setReportModalOpen] = useState<{id: string, type: 'diary_page' | 'comment', authorId: string} | null>(null);
  const [blockConfirmOpen, setBlockConfirmOpen] = useState<string | null>(null); // userId to block
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handlePostComment = (pageId: string) => {
    if (!commentInput.trim()) return;
    onAddComment(pageId, commentInput);
    setCommentInput('');
    setActiveCommentId(null);
  };

  const handleCopyLink = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const handleReportSubmit = (reason: string) => {
      if (reportModalOpen) {
          onReport(reportModalOpen.id, reportModalOpen.type, reason);
          setReportModalOpen(null);
          showToast("Thanks for reporting. We will review this content.");
      }
  };

  const handleBlockConfirm = () => {
      if (blockConfirmOpen) {
          onBlock(blockConfirmOpen);
          setBlockConfirmOpen(null);
          showToast("User blocked. You will no longer see their content.");
      }
  };

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    // Max width increased to 4xl for better tablet experience
    <div className="max-w-4xl mx-auto relative">
      {/* Toast Notification */}
      {toastMessage && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-brand-dark text-white px-6 py-3 rounded-full shadow-2xl z-50 text-sm font-bold animate-fade-in flex items-center gap-2">
              <Check size={16} className="text-brand-green" /> {toastMessage}
          </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8 sticky top-0 bg-brand-light/95 backdrop-blur-sm z-30 py-4 -mx-4 px-4 md:mx-0 md:px-0">
        <button onClick={onBack} className="w-12 h-12 rounded-full bg-white shadow-soft flex items-center justify-center text-gray-600 hover:bg-brand-dark hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </button>
        
        <div className="text-center">
            <h2 className="text-xl font-bold text-brand-dark">{diary.title}</h2>
            <div className="flex items-center justify-center gap-2 mt-1">
                <div className="flex -space-x-2">
                    {diary.participantIds.slice(0, 3).map(uid => (
                        <img key={uid} src={users[uid]?.avatar} className="w-6 h-6 rounded-full border-2 border-brand-light" alt="" />
                    ))}
                </div>
                <p className="text-xs text-gray-400 font-bold">{pages.length} pages</p>
            </div>
        </div>

        <div className="flex gap-3">
             <button 
                onClick={() => setShowInviteModal(true)}
                className="w-12 h-12 rounded-full bg-white text-brand-dark shadow-soft flex items-center justify-center hover:bg-brand-yellow hover:text-brand-dark transition-colors"
            >
              <UserPlus size={20} />
            </button>
            <button 
                onClick={onAddPage}
                className="w-12 h-12 rounded-full bg-brand-dark text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
            >
              <PenTool size={20} />
            </button>
        </div>
      </div>

      {/* Diary Pages Feed */}
      <div className="space-y-8 pb-20">
        {pages.map((page, index) => {
            const author = users[page.authorId] || { name: 'Unknown', avatar: '' };
            const isLiked = page.likes.includes(currentUser.id);
            const isMe = page.authorId === currentUser.id;

            return (
                <div key={page.id} className="bg-white rounded-[2.5rem] p-6 md:p-8 shadow-soft hover:shadow-float transition-shadow relative overflow-visible group">
                    
                    {/* Author Header */}
                    <div className="flex items-center gap-4 mb-6 relative">
                        <img src={author.avatar} alt={author.name} className="w-12 h-12 rounded-full object-cover border-4 border-brand-light" />
                        <div>
                            <p className="font-bold text-brand-dark text-lg">{author.name}</p>
                            <p className="text-xs text-gray-400 font-medium tracking-wide">
                                {new Date(page.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                            </p>
                        </div>
                        
                        <div className="ml-auto flex items-center gap-2">
                            {/* More Options */}
                            {!isMe && (
                                <div className="relative group/more">
                                    <button className="p-2 text-gray-300 hover:text-gray-600 rounded-full hover:bg-gray-100">
                                        <MoreVertical size={20} />
                                    </button>
                                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-2xl shadow-xl border border-gray-100 hidden group-hover/more:block z-20 overflow-hidden">
                                        <button 
                                            onClick={() => setReportModalOpen({ id: page.id, type: 'diary_page', authorId: page.authorId })}
                                            className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 flex items-center gap-2 text-gray-600"
                                        >
                                            <Flag size={14} /> Report
                                        </button>
                                        <button 
                                            onClick={() => setBlockConfirmOpen(page.authorId)}
                                            className="w-full text-left px-4 py-3 text-sm hover:bg-red-50 flex items-center gap-2 text-red-500"
                                        >
                                            <Ban size={14} /> Block User
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="mb-6">
                         {page.imageUrl && (
                            <div className="rounded-3xl overflow-hidden mb-6 shadow-sm border border-gray-100">
                                <img src={page.imageUrl} alt="Drawing" className="w-full object-contain max-h-[500px] bg-white" />
                            </div>
                         )}
                         <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-base font-medium">{page.text}</p>
                    </div>

                    {/* Stickers */}
                    {page.stickers.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-6">
                            {page.stickers.map((s, i) => (
                                <span key={i} className="bg-gray-50 px-3 py-1.5 rounded-xl text-lg select-none border border-gray-100">
                                    {s.sticker}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => onToggleLike(page.id)}
                            className={`h-12 px-5 rounded-full flex items-center gap-2 text-sm font-bold transition-all ${
                                isLiked 
                                ? 'bg-red-50 text-red-500 border border-red-100' 
                                : 'bg-gray-50 text-gray-400 hover:bg-gray-100 border border-transparent'
                            }`}
                        >
                            <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
                            <span>{page.likes.length > 0 ? page.likes.length : ''}</span>
                        </button>
                        
                        <button 
                            onClick={() => setActiveCommentId(activeCommentId === page.id ? null : page.id)}
                            className="h-12 px-5 rounded-full bg-gray-50 text-gray-400 hover:bg-gray-100 flex items-center gap-2 text-sm font-bold transition-colors"
                        >
                            <MessageCircle size={20} />
                            <span>{page.comments.length > 0 ? page.comments.length : ''}</span>
                        </button>

                        <div className="relative group/sticker ml-auto">
                            <button className="h-12 w-12 rounded-full bg-gray-50 text-gray-400 hover:bg-brand-yellow hover:text-brand-dark flex items-center justify-center transition-colors">
                                <Smile size={22} />
                            </button>
                            {/* Sticker Popover */}
                            <div className="absolute right-0 bottom-full mb-2 p-3 bg-white rounded-2xl shadow-float border border-gray-100 hidden group-hover/sticker:flex gap-2 z-10 animate-fade-in">
                                {['🌸', '👍', '🔥', '😂', '🫂', '🍪'].map(emoji => (
                                    <button key={emoji} onClick={() => onAddSticker(page.id, emoji)} className="hover:scale-125 transition-transform text-2xl p-1">
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Comments Dropdown */}
                    {activeCommentId === page.id && (
                        <div className="mt-6 pt-6 border-t border-gray-100 animate-slide-down">
                            <div className="space-y-4 mb-4">
                                {page.comments.length === 0 && <p className="text-center text-xs text-gray-400">No comments yet. Be the first!</p>}
                                {page.comments.map(c => {
                                    if(users[c.authorId]?.blockedUserIds?.includes(currentUser.id)) return null; 
                                    return (
                                        <div key={c.id} className="flex gap-3 text-sm group/comment">
                                            <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0 overflow-hidden mt-1">
                                                <img src={users[c.authorId]?.avatar} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="bg-gray-50 rounded-2xl rounded-tl-none p-3 px-4 flex-1">
                                                <div className="flex justify-between items-start">
                                                    <span className="font-bold text-gray-800 block text-xs mb-1">{users[c.authorId]?.name}</span>
                                                    {c.authorId !== currentUser.id && (
                                                        <button 
                                                            onClick={() => setReportModalOpen({ id: c.id, type: 'comment', authorId: c.authorId })}
                                                            className="text-gray-300 hover:text-red-400 opacity-0 group-hover/comment:opacity-100 transition-opacity"
                                                        >
                                                            <Flag size={10} />
                                                        </button>
                                                    )}
                                                </div>
                                                <span className="text-gray-600">{c.text}</span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                            <div className="relative">
                                <input 
                                    type="text" 
                                    value={commentInput}
                                    onChange={(e) => setCommentInput(e.target.value)}
                                    placeholder="Write a warm comment..."
                                    className="w-full pl-5 pr-14 py-3.5 rounded-full border-2 border-transparent bg-gray-50 focus:bg-white focus:border-brand-green/30 focus:outline-none text-sm transition-all"
                                    onKeyDown={(e) => e.key === 'Enter' && handlePostComment(page.id)}
                                />
                                <button 
                                    onClick={() => handlePostComment(page.id)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-green font-bold text-xs px-3 py-1.5 hover:bg-green-50 rounded-full"
                                >
                                    POST
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            );
        })}

        {pages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-300">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-soft">
                    <PenTool size={32} className="text-brand-green" />
                </div>
                <h3 className="text-xl font-bold text-brand-dark mb-2">Start this Diary</h3>
                <p className="text-sm">No stories yet. Why not write the first one?</p>
                <button onClick={onAddPage} className="mt-6 bg-brand-dark text-white px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-transform">
                    Write First Entry
                </button>
            </div>
        )}
      </div>

      {/* Invite Friends Modal */}
      {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm" onClick={() => setShowInviteModal(false)}></div>
              <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-slide-up max-h-[85vh] overflow-y-auto">
                  <button onClick={() => setShowInviteModal(false)} className="absolute top-6 right-6 text-gray-400 hover:text-gray-600">
                      <X size={24} />
                  </button>
                  
                  <div className="text-center mb-8">
                      <div className="w-16 h-16 bg-brand-yellow/20 text-brand-dark rounded-full flex items-center justify-center mx-auto mb-4">
                          <UserPlus size={28} />
                      </div>
                      <h3 className="text-2xl font-bold text-brand-dark">Invite Friends</h3>
                      <p className="text-gray-400 text-sm mt-2">Let them write stories with you.</p>
                  </div>

                  {/* Real QR Code for Diary Join */}
                  <div className="bg-white p-4 rounded-3xl mb-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 shadow-sm relative group">
                      <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('kizuna://join-diary/' + diary.id)}`}
                          alt="Diary Invite QR"
                          className="w-40 h-40 rounded-xl"
                      />
                      <div className="absolute -bottom-3 bg-brand-green text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-md">
                          DIARY KEY
                      </div>
                  </div>
                  <p className="text-center text-xs text-gray-400 font-bold tracking-wider mb-6">SCAN TO JOIN THIS DIARY</p>

                  {/* Copy Link */}
                  <button 
                    onClick={handleCopyLink}
                    className="w-full bg-brand-light hover:bg-brand-green hover:text-white text-brand-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all mb-6"
                  >
                      {copied ? <Check size={20} /> : <Copy size={20} />}
                      {copied ? 'Copied!' : 'Copy Invite Link'}
                  </button>

                  {/* Member List */}
                  <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Current Members</p>
                      <div className="space-y-3">
                          {diary.participantIds.map(uid => (
                              <div key={uid} className="flex items-center gap-3">
                                  <img src={users[uid]?.avatar} className="w-10 h-10 rounded-full border border-gray-100" />
                                  <span className="font-bold text-sm text-gray-700">{users[uid]?.name}</span>
                                  {uid === diary.ownerId && <span className="text-[10px] bg-brand-yellow/30 text-brand-dark px-2 py-0.5 rounded-full font-bold ml-auto">OWNER</span>}
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Compliance: Report Modal */}
      {reportModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setReportModalOpen(null)}></div>
              <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-slide-up">
                  <h3 className="text-xl font-bold text-brand-dark mb-2 flex items-center gap-2">
                      <AlertTriangle className="text-red-500" /> Report Content
                  </h3>
                  <p className="text-gray-500 text-sm mb-6">Why are you reporting this content?</p>
                  <div className="space-y-2">
                      {['Inappropriate Content', 'Spam or Scam', 'Harassment', 'Other'].map(reason => (
                          <button 
                            key={reason} 
                            onClick={() => handleReportSubmit(reason)}
                            className="w-full text-left p-4 rounded-xl bg-gray-50 hover:bg-brand-light font-bold text-sm transition-colors"
                          >
                              {reason}
                          </button>
                      ))}
                  </div>
                  <button onClick={() => setReportModalOpen(null)} className="mt-6 w-full py-3 text-gray-400 font-bold text-sm">Cancel</button>
              </div>
          </div>
      )}

      {/* Compliance: Block Confirmation */}
      {blockConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setBlockConfirmOpen(null)}></div>
              <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm relative z-10 shadow-2xl animate-slide-up text-center">
                   <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Ban size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-brand-dark mb-2">Block this user?</h3>
                  <p className="text-gray-500 text-sm mb-6">You will no longer see their diaries, pages, or comments. This action cannot be easily undone.</p>
                  
                  <div className="flex gap-3">
                      <button onClick={() => setBlockConfirmOpen(null)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600">Cancel</button>
                      <button onClick={handleBlockConfirm} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold shadow-lg hover:bg-red-600">Block</button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};
