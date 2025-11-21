import React from "react";
import { ChatMessage, GroundingSource, MessagePart } from "../utils/types";
import { CheckmarkIcon, CopyIcon, DownloadIcon, EditIcon, ListenIcon, MoreIcon, ShareIcon, StopIcon, ThumbsDownIcon, ThumbsUpIcon } from "./Icons";
import { DropdownMenu } from "./DropdownMenu";

interface ChatMessageProps {
  msg: ChatMessage;
  index: number;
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

export const ChatMessageComponent: React.FC<ChatMessageProps> = ({
  msg,
  index,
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
  const isEditingThisMessage = editingMessageIndex === index;
  const isToolIntro = msg.type === 'tool-intro';

  return (
    <div key={index} className={`message ${msg.role} ${isEditingThisMessage ? 'editing' : ''} ${isToolIntro ? 'tool-intro-message' : ''}`}>
      <div className="message-content">
        {isEditingThisMessage ? (
          <>
            <textarea
              className="edit-textarea"
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              rows={3}
              autoFocus
            />
            <div className="edit-actions">
              <button onClick={handleSaveEdit} className="icon-btn save-btn" aria-label="Save changes" disabled={false}><SaveIcon /></button>
              <button onClick={handleCancelEdit} className="icon-btn cancel-btn" aria-label="Cancel editing" disabled={false}><CancelIcon /></button>
            </div>
          </>
        ) : (
          <>
            {msg.parts.map((part, partIndex) => {
              if (part.text === 'loading' || part.text?.includes('masterpiece is being created') || part.text === 'Generating your image...') {
                return (
                  <div key={partIndex} className="loader-container">
                    { part.text !== 'loading' && <p>{part.text}</p> }
                    <div className="loader"><div className="dot"></div><div className="dot"></div><div className="dot"></div></div>
                  </div>
                );
              }
              if (part.text) {
                return <div key={partIndex} dangerouslySetInnerHTML={{ __html: part.text }}></div>;
              }
              if (part.inlineData) {
                const altText = msg.role === 'user' ? "User uploaded content" : "Generated content";
                const isGeneratedImage = msg.role === 'model';
                const imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
                const fileExtension = part.inlineData.mimeType.split('/')[1]?.split('+')[0] || 'png';

                return (
                  <div key={partIndex} className="image-wrapper">
                    <img src={imageUrl} alt={altText} />
                    {isGeneratedImage && (
                      <a
                        href={imageUrl}
                        download={`gemini-generated-image.${fileExtension}`}
                        className="icon-btn download-btn"
                        aria-label="Download image"
                        title="Download image"
                      >
                        <DownloadIcon />
                      </a>
                    )}
                  </div>
                );
              }
              if (part.videoData) {
                  return (
                      <div key={partIndex} className="video-wrapper">
                          <video
                              src={part.videoData.uri}
                              controls
                              className="generated-video"
                              style={{ aspectRatio: videoAspectRatio }}
                          />
                          <a
                              href={part.videoData.uri}
                              download={`gemini-generated-video.mp4`}
                              className="icon-btn download-btn"
                              aria-label="Download video"
                              title="Download video"
                          >
                              <DownloadIcon />
                          </a>
                      </div>
                  );
              }
              return null;
            })}

            {msg.role === 'model' && msg.sources && msg.sources.length > 0 && (
              <div className="sources-container">
                <h4>Sources</h4>
                <ul>
                  {msg.sources.map((source: GroundingSource, i: number) => source.web && (
                    <li key={i}>
                      <a href={source.web.uri} target="_blank" rel="noopener noreferrer">
                        {source.web.title || source.web.uri}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {msg.role === 'user' && !false && editingMessageIndex === null && ( // isLoading always false here
              <button className="icon-btn edit-btn" onClick={() => handleStartEdit(index)} aria-label="Edit message">
                <EditIcon />
              </button>
            )}
            {msg.role === 'model' && !isToolIntro && msg.parts[0]?.text !== 'loading' && !msg.parts[0]?.text?.includes('### ') && (
              <div className="message-actions">
                <button
                  className={`icon-btn feedback-btn ${feedback[activeChatId || '']?.[index] === 'liked' ? 'active' : ''}`}
                  onClick={() => handleFeedback(index, 'liked')}
                  aria-label="Like response"
                >
                  <ThumbsUpIcon />
                </button>
                <button
                  className={`icon-btn feedback-btn ${feedback[activeChatId || '']?.[index] === 'disliked' ? 'active' : ''}`}
                  onClick={() => handleFeedback(index, 'disliked')}
                  aria-label="Dislike response"
                >
                  <ThumbsDownIcon />
                </button>
                <button className="icon-btn" onClick={() => handleShare(msg.parts.map((p: MessagePart) => p.text || '').join('\n'))} aria-label="Share response">
                  <ShareIcon />
                </button>
                <button className="icon-btn" onClick={() => handleCopy(msg.parts.map((p: MessagePart) => p.text || '').join('\n'), index)} aria-label="Copy response">
                  {copiedMessageIndex === index ? <CheckmarkIcon /> : <CopyIcon />}
                </button>
                <div className="more-options-container">
                  <button className="icon-btn" onClick={() => setMoreOptionsMenuIndex(moreOptionsMenuIndex === index ? null : index)} aria-label="More options">
                    <MoreIcon />
                  </button>
                  {moreOptionsMenuIndex === index && (
                    <DropdownMenu menuRef={null} buttonRef={null} className="more-options-menu">
                      <button type="button" className="menu-item" onClick={() => handleListen(msg.parts.map((p: MessagePart) => p.text || '').join('\n'), index)}>
                         {speakingMessageIndex === index ? <StopIcon /> : <ListenIcon />}
                         <span>{speakingMessageIndex === index ? 'Stop' : 'Listen'}</span>
                      </button>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};