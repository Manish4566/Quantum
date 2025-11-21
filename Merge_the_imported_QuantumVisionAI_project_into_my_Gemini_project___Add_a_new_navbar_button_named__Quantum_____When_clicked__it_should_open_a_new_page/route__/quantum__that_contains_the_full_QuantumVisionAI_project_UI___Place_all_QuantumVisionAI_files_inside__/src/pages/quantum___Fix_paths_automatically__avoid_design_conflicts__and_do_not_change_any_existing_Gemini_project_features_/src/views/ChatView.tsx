import React from 'react';
import { ChatMessage } from '../utils/types';
import { ChatMessageComponent } from '../components/ChatMessage';

interface ChatViewProps {
  isChatActive: boolean;
  activeChatMessages: ChatMessage[];
  editingMessageIndex: number | null;
  editingText: string;
  handleSaveEdit: () => Promise<void>;
  handleCancelEdit: () => void;
  handleStartEdit: (index: number) => void;
  feedback: { [chatId: string]: { [messageIndex: number]: 'liked' | 'disliked' | null } };
  activeChatId: string | null;
  handleFeedback: (index: number, type: 'liked' | 'disliked') => void;
  handleShare: (textToShare: string) => Promise<void>;
  handleCopy: (textToCopy: string, index: number) => void;
  copiedMessageIndex: number | null;
  moreOptionsMenuIndex: number | null;
  setMoreOptionsMenuIndex: React.Dispatch<React.SetStateAction<number | null>>;
  handleListen: (textToSpeak: string, index: number) => void;
  speakingMessageIndex: number | null;
  videoAspectRatio: '16:9' | '9:16';
}

export const ChatView: React.FC<ChatViewProps> = ({
  isChatActive,
  activeChatMessages,
  editingMessageIndex,
  editingText,
  handleSaveEdit,
  handleCancelEdit,
  handleStartEdit,
  feedback,
  activeChatId,
  handleFeedback,
  handleShare,
  handleCopy,
  copiedMessageIndex,
  moreOptionsMenuIndex,
  setMoreOptionsMenuIndex,
  handleListen,
  speakingMessageIndex,
  videoAspectRatio,
}) => {
  return (
    !isChatActive ? (
      <div className="initial-view">
        <h2><span>Hello, Manish</span></h2>
      </div>
    ) : (
      <div className="chat-view">
        {activeChatMessages.map((msg, index) => (
          <ChatMessageComponent
            key={index}
            msg={msg}
            index={index}
            editingMessageIndex={editingMessageIndex}
            editingText={editingText}
            handleSaveEdit={handleSaveEdit}
            handleCancelEdit={handleCancelEdit}
            handleStartEdit={handleStartEdit}
            feedback={feedback}
            activeChatId={activeChatId}
            handleFeedback={handleFeedback}
            handleShare={handleShare}
            handleCopy={handleCopy}
            copiedMessageIndex={copiedMessageIndex}
            moreOptionsMenuIndex={moreOptionsMenuIndex}
            setMoreOptionsMenuIndex={setMoreOptionsMenuIndex}
            handleListen={handleListen}
            speakingMessageIndex={speakingMessageIndex}
            videoAspectRatio={videoAspectRatio}
          />
        ))}
      </div>
    )
  );
};