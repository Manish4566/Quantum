import React, { FormEvent, useRef, useEffect, useState } from "react";
import { ActiveView, ModelType } from "../utils/types";
import { modelDisplayNames } from "../utils/constants";
import {
  MicIcon,
  SendIcon,
  ImageIcon,
  VideoIcon,
  SearchIcon,
  ToolsIcon,
  DropdownIcon,
  CheckmarkIcon,
  StopIcon,
  ListenIcon,
  ZipIcon
} from "./Icons";
import { DropdownMenu } from "./DropdownMenu";

interface InputAreaProps {
  prompt: string;
  setPrompt: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  handleSendMessage: (currentPrompt: string) => Promise<void>;
  isImageGenMode: boolean;
  setIsImageGenMode: React.Dispatch<React.SetStateAction<boolean>>;
  isVideoGenMode: boolean;
  setIsVideoGenMode: React.Dispatch<React.SetStateAction<boolean>>;
  isDeepResearchMode: boolean;
  setIsDeepResearchMode: React.Dispatch<React.SetStateAction<boolean>>;
  isGoogleSearchMode: boolean;
  setIsGoogleSearchMode: React.Dispatch<React.SetStateAction<boolean>>;
  uploadedImage: { data: string; mimeType: string; name: string } | null;
  setUploadedImage: React.Dispatch<React.SetStateAction<typeof uploadedImage>>;
  uploadedZip: { data: string; mimeType: string; name: string } | null;
  setUploadedZip: React.Dispatch<React.SetStateAction<typeof uploadedZip>>;
  videoAspectRatio: '16:9' | '9:16';
  setVideoAspectRatio: React.Dispatch<React.SetStateAction<'16:9' | '9:16'>>;
  imageAspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  setImageAspectRatio: React.Dispatch<React.SetStateAction<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>>;
  activeModel: ModelType;
  handleModelChange: (newModel: ModelType) => void;
  hasSelectedApiKey: boolean;
  handleSelectApiKey: () => Promise<void>;
  handleUploadFile: (file: File) => void;
}

export const InputArea: React.FC<InputAreaProps> = ({
  prompt,
  setPrompt,
  isLoading,
  handleSendMessage,
  isImageGenMode,
  setIsImageGenMode,
  isVideoGenMode,
  setIsVideoGenMode,
  isDeepResearchMode,
  setIsDeepResearchMode,
  isGoogleSearchMode,
  setIsGoogleSearchMode,
  uploadedImage,
  setUploadedImage,
  uploadedZip,
  setUploadedZip,
  videoAspectRatio,
  setVideoAspectRatio,
  imageAspectRatio,
  setImageAspectRatio,
  activeModel,
  handleModelChange,
  hasSelectedApiKey,
  handleSelectApiKey,
  handleUploadFile,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState<boolean>(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState<boolean>(false);

  const modelMenuRef = useRef<HTMLDivElement>(null);
  const modelBtnRef = useRef<HTMLDivElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);
  const toolsBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => setPrompt(Array.from(event.results).map((r: any) => r[0].transcript).join(''));
      recognition.onend = () => setIsRecording(false);
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
      recognitionRef.current = recognition;
    } else {
      console.warn("Speech recognition not supported in this browser.");
    }
  }, []);

  useEffect(() => {
    const handleClickAway = (event: MouseEvent) => {
      if (
        modelMenuRef.current &&
        !modelMenuRef.current.contains(event.target as Node) &&
        modelBtnRef.current &&
        !modelBtnRef.current.contains(event.target as Node)
      ) {
        setIsModelMenuOpen(false);
      }
      if (
        toolsMenuRef.current &&
        !toolsMenuRef.current.contains(event.target as Node) &&
        toolsBtnRef.current &&
        !toolsBtnRef.current.contains(event.target as Node)
      ) {
        setIsToolsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickAway);
    return () => document.removeEventListener('mousedown', handleClickAway);
  }, []);

  const adjustTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(adjustTextareaHeight, [prompt]);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(prompt);
  };

  const handleMicClick = () => {
    if (!recognitionRef.current) return alert("Speech recognition is not supported.");
    isRecording ? recognitionRef.current.stop() : recognitionRef.current.start();
  };

  const handleToggleDeepResearchMode = () => {
    const willBeOn = !isDeepResearchMode;
    setIsDeepResearchMode(willBeOn);
    if (willBeOn) {
      setIsImageGenMode(false);
      setIsVideoGenMode(false);
      setIsGoogleSearchMode(false);
      setUploadedImage(null);
      setUploadedZip(null);
    }
    setIsToolsMenuOpen(false);
  };
  
  const handleToggleImageGenMode = () => {
    const willBeOn = !isImageGenMode;
    setIsImageGenMode(willBeOn);
    if (willBeOn) {
      setIsDeepResearchMode(false);
      setIsVideoGenMode(false);
      setIsGoogleSearchMode(false);
      setUploadedImage(null);
      setUploadedZip(null);
    }
    setIsToolsMenuOpen(false);
  };

  const handleToggleVideoGenMode = () => {
    const willBeOn = !isVideoGenMode;
    setIsVideoGenMode(willBeOn);
    if (willBeOn) {
      setIsImageGenMode(false);
      setIsDeepResearchMode(false);
      setIsGoogleSearchMode(false);
      setUploadedImage(null);
      setUploadedZip(null);
    }
    setIsToolsMenuOpen(false);
  };

  const handleToggleGoogleSearchMode = () => {
    const willBeOn = !isGoogleSearchMode;
    setIsGoogleSearchMode(willBeOn);
    if (willBeOn) {
      setIsImageGenMode(false);
      setIsDeepResearchMode(false);
      setIsVideoGenMode(false);
      setUploadedImage(null);
      setUploadedZip(null);
    }
    setIsToolsMenuOpen(false);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUploadFile(file);
    }
    if (e.target) e.target.value = '';
  };

  return (
    <div className="input-area-wrapper">
      <div className="input-area-container">
          {(isVideoGenMode && !hasSelectedApiKey) || (uploadedZip && !hasSelectedApiKey) && (
              <div className="api-key-prompt">
                  <h3>Project API Key Required for Advanced Features</h3>
                  <p>To use video generation or advanced file processing, please select a project with the Gemini API enabled. For more information, see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer">billing documentation</a>.</p>
                  <button onClick={handleSelectApiKey}>Select Project API Key</button>
              </div>
          )}
        <form className="input-form" onSubmit={handleFormSubmit}>
          <div className="input-form-top">
              <input type="file" ref={fileInputRef} onChange={handleFileSelect} style={{ display: 'none' }} accept="image/*,.zip" />
              {(uploadedImage || uploadedZip) && (
                  <div className="image-chip-container">
                      {uploadedImage && (
                          <div className="image-chip">
                              <ImageIcon />
                              <span>{uploadedImage.name}</span>
                              <button type="button" onClick={() => setUploadedImage(null)}>&times;</button>
                          </div>
                      )}
                      {uploadedZip && (
                          <div className="image-chip">
                              <ZipIcon />
                              <span>{uploadedZip.name}</span>
                              <button type="button" onClick={() => { setUploadedZip(null); setPrompt(""); }}>&times;</button>
                          </div>
                      )}
                  </div>
              )}
              {isDeepResearchMode && (
                   <div className="image-chip-container">
                      <div className="research-chip">
                          <SearchIcon />
                          <span>Deep Research Mode</span>
                          <button type="button" onClick={handleToggleDeepResearchMode}>&times;</button>
                      </div>
                  </div>
              )}
              {isGoogleSearchMode && (
                   <div className="image-chip-container">
                      <div className="research-chip">
                          <SearchIcon />
                          <span>Google Search Mode</span>
                          <button type="button" onClick={handleToggleGoogleSearchMode}>&times;</button>
                      </div>
                  </div>
              )}
              {isImageGenMode && (
                   <div className="image-chip-container">
                      <div className="image-chip">
                          <ImageIcon />
                          <span>Image Generation Mode</span>
                          <button type="button" onClick={handleToggleImageGenMode}>&times;</button>
                      </div>
                      <div className="aspect-ratio-toggle">
                          {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map(ar => (
                              <button type="button" key={ar} className={imageAspectRatio === ar ? 'active' : ''} onClick={() => setImageAspectRatio(ar)}>{ar}</button>
                          ))}
                      </div>
                  </div>
              )}
              {isVideoGenMode && (
                   <div className="video-chip-container">
                      <div className="image-chip">
                          <VideoIcon />
                          <span>Video Generation Mode</span>
                          <button type="button" onClick={handleToggleVideoGenMode}>&times;</button>
                      </div>
                      <div className="aspect-ratio-toggle">
                          <button type="button" className={videoAspectRatio === '16:9' ? 'active' : ''} onClick={() => setVideoAspectRatio('16:9')}>16:9</button>
                          <button type="button" className={videoAspectRatio === '9:16' ? 'active' : ''} onClick={() => setVideoAspectRatio('9:16')}>9:16</button>
                      </div>
                  </div>
              )}
            <textarea
              ref={textareaRef}
              placeholder="Enter a prompt here"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleFormSubmit(e);
                }
              }}
              rows={1}
            />
          </div>
          <div className="input-form-bottom">
            <div className="bottom-left">
              <div className="tools-menu-container">
                  <button 
                      ref={toolsBtnRef}
                      type="button" 
                      className={`tools-btn ${(isDeepResearchMode || isImageGenMode || isVideoGenMode || isGoogleSearchMode) ? 'active' : ''}`}
                      onClick={() => setIsToolsMenuOpen(!isToolsMenuOpen)}
                  >
                      <ToolsIcon />
                      <span>Tools</span>
                  </button>
                  {isToolsMenuOpen && (
                      <DropdownMenu menuRef={toolsMenuRef} buttonRef={toolsBtnRef} className="tools-menu">
                          <button type="button" className="menu-item" onClick={handleToggleDeepResearchMode}>
                              <SearchIcon />
                              <span>{isDeepResearchMode ? 'Exit' : ''} Deep Research</span>
                          </button>
                          <button type="button" className="menu-item" onClick={handleToggleImageGenMode}>
                              <ImageIcon />
                              <span>{isImageGenMode ? 'Exit' : ''} Image Generation</span>
                          </button>
                          <button type="button" className="menu-item" onClick={handleToggleVideoGenMode}>
                              <VideoIcon />
                              <span>{isVideoGenMode ? 'Exit' : ''} Video Generation</span>
                          </button>
                          <button type="button" className="menu-item" onClick={handleToggleGoogleSearchMode}>
                              <SearchIcon />
                              <span>{isGoogleSearchMode ? 'Exit' : ''} Google Search</span>
                          </button>
                      </DropdownMenu>
                  )}
              </div>

              <button type="button" className="icon-btn" onClick={handleUploadClick}>
                <ImageIcon />
              </button>
            </div>
            <div className="bottom-right">
              <div ref={modelBtnRef} className="model-selector-container">
                  <div className="model-selector" onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}>
                      <span>{modelDisplayNames[activeModel]}</span>
                      <DropdownIcon />
                  </div>
                  {isModelMenuOpen && (
                  <DropdownMenu menuRef={modelMenuRef} buttonRef={modelBtnRef} className="model-menu">
                      <button type="button" className="menu-item" onClick={() => handleModelChange('gemini-2.5-flash')}>
                      <span>2.5 Flash</span>
                      </button>
                      <button type="button" className="menu-item" onClick={() => handleModelChange('gemini-2.5-pro')}>
                      <span>2.5 Pro</span>
                      </button>
                  </DropdownMenu>
                  )}
              </div>

              <button type="button" className={`icon-btn ${isRecording ? 'recording' : ''}`} onClick={handleMicClick}>
                <MicIcon />
              </button>
              <button type="submit" className="icon-btn" disabled={isLoading || (!prompt.trim() && !uploadedImage && !uploadedZip)}>
                <SendIcon />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};