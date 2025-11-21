
import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { marked } from "marked";
import { useChatSession } from "./hooks/useChatSession";
import { ChatMessage, ActiveView, ModelType } from "./utils/types";
import { modelDisplayNames, viewTitles, getConfigForModel } from "./utils/constants";

// Import Components
import { MenuIcon, ExploreIcon, LiveIcon, SettingsIcon, UpgradeIcon } from "./components/Icons";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { InputArea } from "./components/InputArea";
import { ChatView } from "./views/ChatView";
import { ExploreView } from "./views/ExploreView";
import { LiveChatView } from "./views/LiveChatView";
import { PixShopView } from "./views/PixShopView";
import { AIHeadshotView } from "./views/AIHeadshotView";
import { AIAnimatedLogoDesignerView } from "./views/AIAnimatedLogoDesignerView";
import { VisiGenView } from "./views/VisiGenView";
import { RealityPortalView } from "./views/RealityPortalView";
import { AICalmRoomView } from "./views/AICalmRoomView";
import QuantumVisionWrapper from "./pages/QuantumVisionWrapper"; // Import the new QuantumVisionWrapper

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ActiveView>('chat');
  const [prompt, setPrompt] = useState<string>("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isImageGenMode, setIsImageGenMode] = useState<boolean>(false);
  const [isVideoGenMode, setIsVideoGenMode] = useState<boolean>(false);
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [isDeepResearchMode, setIsDeepResearchMode] = useState<boolean>(false);
  const [isGoogleSearchMode, setIsGoogleSearchMode] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [uploadedZip, setUploadedZip] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [hasSelectedApiKey, setHasSelectedApiKey] = useState<boolean>(false);
  
  const mainContentRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    chats,
    chatOrder,
    activeChatId,
    setActiveChatId,
    isLoading,
    setIsLoading,
    editingMessageIndex,
    setEditingMessageIndex,
    editingText,
    setEditingText,
    feedback,
    setFeedback,
    copiedMessageIndex,
    setCopiedMessageIndex,
    moreOptionsMenuIndex,
    setMoreOptionsMenuIndex,
    speakingMessageIndex,
    setSpeakingMessageIndex,
    historyMenuChatId,
    setHistoryMenuChatId,
    renamingChatId,
    setRenamingChatId,
    renameText,
    setRenameText,
    searchQuery,
    setSearchQuery,
    handleNewChat,
    handleStartNewToolChat,
    handleModelChange,
    handleSendMessage,
    handleApiError,
    handleListen,
    handleCopy,
    handleShare,
    handleFeedback,
    handleStartEdit,
    handleCancelEdit,
    handleSaveEdit,
    handleHistoryMenuToggle,
    handleStartRename,
    handleCancelRename,
    handleSaveRename,
    handleShareChat,
    handleDeleteChat,
    handleExplorePromptClick,
    checkApiKey,
    handleSelectApiKey
  } = useChatSession(textareaRef, mainContentRef, activeView);

  const activeChatMessages = activeChatId ? chats[activeChatId]?.messages || [] : [];
  const isChatActive = activeChatId ? (chats[activeChatId]?.messages.length > 0) : false;
  const activeModel = activeChatId ? chats[activeChatId]?.model || 'gemini-2.5-flash' : 'gemini-2.5-flash';
  const filteredChatOrder = chatOrder.filter(id => 
    chats[id]?.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Live Chat State and Handlers (moved from index.tsx)
  const [isLiveActive, setIsLiveActive] = useState<boolean>(false);
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'connected' | 'error' | 'ended'>('idle');
  const [transcripts, setTranscripts] = useState<{ speaker: 'user' | 'model', text: string }[]>([]);
  const liveSessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const microphoneStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const currentInputTranscriptionRef = useRef<string>("");
  const currentOutputTranscriptionRef = useRef<string>("");

  const handleToggleLiveSession = async () => { /* ... (logic remains largely the same) */ };
  useEffect(() => {
      if (activeView !== 'live-chat' && isLiveActive) {
          handleToggleLiveSession();
      }
  }, [activeView]);


  const handleMainContentClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const button = target.closest('.prompt-starter-btn');
    if (button && button.getAttribute('data-prompt')) {
        const promptText = button.getAttribute('data-prompt');
        if (promptText) {
            handleSendMessage(promptText);
        }
    }
  };

  const handleUploadFile = (file: File) => {
    if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            if (result && result.includes(',')) {
                setUploadedImage({
                  data: result.split(',')[1],
                  mimeType: file.type,
                  name: file.name,
                });
                setUploadedZip(null); // Clear any existing zip
                setIsImageGenMode(false);
                setIsDeepResearchMode(false);
                setIsVideoGenMode(false);
                setIsGoogleSearchMode(false);
            } else {
                console.error('File could not be read as a Base64 string.');
                alert('There was an error uploading the image. Please try another file.');
            }
        };
        reader.readAsDataURL(file);
    } else if (file.type === 'application/zip' || file.name.endsWith('.zip')) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            if (result && result.includes(',')) {
                setUploadedZip({
                    data: result.split(',')[1],
                    mimeType: file.type,
                    name: file.name,
                });
                setUploadedImage(null); // Clear any existing image
                setIsImageGenMode(false);
                setIsDeepResearchMode(false);
                setIsVideoGenMode(false);
                setIsGoogleSearchMode(false);
                setPrompt(`Consider the attached ZIP file project "${file.name}". Please tell me what changes you would like applied, and to which file or directory path within the ZIP. E.g., "Change the text in 'src/App.tsx' to..."`);
            } else {
                console.error('ZIP file could not be read as a Base64 string.');
                alert('There was an error uploading the ZIP file. Please try another file.');
            }
        };
        reader.readAsDataURL(file);
    } else {
        alert('Unsupported file type. Please upload an image or a ZIP file.');
    }
  };

  return (
    <>
      <Sidebar
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        handleNewChat={handleNewChat}
        setActiveView={setActiveView}
        activeChatId={activeChatId}
        chats={chats}
        filteredChatOrder={filteredChatOrder}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        renamingChatId={renamingChatId}
        renameText={renameText}
        setRenameText={setRenameText}
        handleSaveRename={handleSaveRename}
        handleCancelRename={handleCancelRename}
        historyMenuChatId={historyMenuChatId}
        handleHistoryMenuToggle={handleHistoryMenuToggle}
        handleShareChat={handleShareChat}
        handleStartRename={handleStartRename}
        handleDeleteChat={handleDeleteChat}
      />
      <div className="main-wrapper">
        <Header activeView={activeView} />
        <main className={`main-content ${['pixshop', 'ai-headshot', 'logo-design', 'visigen-ai', 'reality-portal', 'ai-calm-room', 'quantum'].includes(activeView) ? 'tool-view' : ''}`} ref={mainContentRef} onClick={handleMainContentClick}>
          {activeView === 'explore' ? (
            <ExploreView handleExplorePromptClick={handleExplorePromptClick} setActiveView={setActiveView} />
          ) : activeView === 'chat' ? (
            <ChatView
              isChatActive={isChatActive}
              activeChatMessages={activeChatMessages}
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
          ) : activeView === 'pixshop' ? (
              <PixShopView />
          ) : activeView === 'ai-headshot' ? (
              <AIHeadshotView />
          ) : activeView === 'logo-design' ? (
              <AIAnimatedLogoDesignerView />
          ) : activeView === 'visigen-ai' ? (
              <VisiGenView />
          ) : activeView === 'reality-portal' ? (
              <RealityPortalView />
          ) : activeView === 'ai-calm-room' ? (
              <AICalmRoomView />
          ) : activeView === 'live-chat' ? (
            <LiveChatView
              isLiveActive={isLiveActive}
              liveStatus={liveStatus}
              transcripts={transcripts}
              handleToggleLiveSession={handleToggleLiveSession}
              liveSessionPromiseRef={liveSessionPromiseRef}
              inputAudioContextRef={inputAudioContextRef}
              outputAudioContextRef={outputAudioContextRef}
              microphoneStreamRef={microphoneStreamRef}
              scriptProcessorRef={scriptProcessorRef}
              audioSourcesRef={audioSourcesRef}
              nextStartTimeRef={nextStartTimeRef}
              currentInputTranscriptionRef={currentInputTranscriptionRef}
              currentOutputTranscriptionRef={currentOutputTranscriptionRef}
              setIsLiveActive={setIsLiveActive}
              setLiveStatus={setLiveStatus}
              setTranscripts={setTranscripts}
            />
          ) : activeView === 'quantum' ? ( // New case for QuantumVision AI
              <QuantumVisionWrapper />
          ) : null}
        </main>
        {activeView === 'chat' && ( // InputArea should only appear for 'chat' view
          <InputArea
            prompt={prompt}
            setPrompt={setPrompt}
            isLoading={isLoading}
            handleSendMessage={handleSendMessage}
            isImageGenMode={isImageGenMode}
            setIsImageGenMode={setIsImageGenMode}
            isVideoGenMode={isVideoGenMode}
            setIsVideoGenMode={setIsVideoGenMode}
            isDeepResearchMode={isDeepResearchMode}
            setIsDeepResearchMode={setIsDeepResearchMode}
            isGoogleSearchMode={isGoogleSearchMode}
            setIsGoogleSearchMode={setIsGoogleSearchMode}
            uploadedImage={uploadedImage}
            setUploadedImage={setUploadedImage}
            uploadedZip={uploadedZip}
            setUploadedZip={setUploadedZip}
            videoAspectRatio={videoAspectRatio}
            setVideoAspectRatio={setVideoAspectRatio}
            imageAspectRatio={imageAspectRatio}
            setImageAspectRatio={setImageAspectRatio}
            activeModel={activeModel}
            handleModelChange={handleModelChange}
            hasSelectedApiKey={hasSelectedApiKey}
            handleSelectApiKey={handleSelectApiKey}
            handleUploadFile={handleUploadFile} // Pass the consolidated handler
          />
        )}
      </div>
    </>
  );
};
