import React, { useState, useEffect, useRef, FormEvent, useCallback } from "react";
import { GoogleGenAI, Modality, Type, Chat } from "@google/genai";
import { marked } from "marked";
import { ChatMessage, ChatSession, ModelType, ActiveView, GroundingSource, MessagePart } from "../utils/types";
import { getConfigForModel } from "../utils/constants";
import { decode, decodeAudioData, createBlob } from "../utils/audio";
import { SendIcon } from "../components/Icons";

declare global {
  interface Window {
    aistudio: {
      openSelectKey: () => Promise<void>;
      hasSelectedApiKey: () => Promise<boolean>;
    };
  }
}

export const useChatSession = (
  textareaRef: React.RefObject<HTMLTextAreaElement>,
  mainContentRef: React.RefObject<HTMLDivElement>,
  activeView: ActiveView,
) => {
  const [chats, setChats] = useState<{ [id: string]: ChatSession }>({});
  const [chatOrder, setChatOrder] = useState<string[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState<string>("");
  const [feedback, setFeedback] = useState<{ [chatId: string]: { [messageIndex: number]: 'liked' | 'disliked' | null } }>({});
  const [copiedMessageIndex, setCopiedMessageIndex] = useState<number | null>(null);
  const [moreOptionsMenuIndex, setMoreOptionsMenuIndex] = useState<number | null>(null);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [historyMenuChatId, setHistoryMenuChatId] = useState<string | null>(null);
  const [renamingChatId, setRenamingChatId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hasSelectedApiKey, setHasSelectedApiKey] = useState<boolean>(false);
  
  const isInitialLoad = useRef(true);

  const checkApiKey = useCallback(async () => {
    if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasSelectedApiKey(hasKey);
        return hasKey;
    } else {
        setHasSelectedApiKey(true); // Assume true if running outside AI Studio
        return true;
    }
  }, []);

  const handleSelectApiKey = useCallback(async () => {
      if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
        await window.aistudio.openSelectKey();
        await checkApiKey();
      }
  }, [checkApiKey]);

  const createNewChat = useCallback((model: ModelType = 'gemini-2.5-flash'): ChatSession => {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
    return {
      title: "New Chat",
      messages: [],
      model: model,
      chatInstance: ai.chats.create({
        model: model,
        config: getConfigForModel(model),
      })
    };
  }, []);

  const handleNewChat = useCallback(() => {
    const newId = Date.now().toString();
    setChats(prev => ({ ...prev, [newId]: createNewChat() }));
    setChatOrder(prev => [newId, ...prev]);
    setActiveChatId(newId);
    return newId;
  }, [createNewChat]);

  const handleStartNewToolChat = useCallback((tool: 'book-writer', setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>) => {
    setActiveView('chat');
    const newId = Date.now().toString();
    
    let initialMessage: ChatMessage;
    let chatTitle: string;

    if (tool === 'book-writer') {
        chatTitle = "AI Book Writing";
        initialMessage = {
            role: 'model',
            type: 'tool-intro',
            parts: [{ text: `
                <div class="book-writer-intro-content">
                    <div class="book-writer-icon-wrapper">
                        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="currentColor"><path d="M0 0h24v24H0z" fill="none"/><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>
                    </div>
                    <h2>AI Book Writing</h2>
                    <p>Helping you write your book, from idea to publication.</p>
                    <div class="prompt-starters">
                        <button class="prompt-starter-btn" data-prompt="Let's start my book! Ask me for the initial details like title, genre, characters, and tone.">Let's start my book! Ask for the initial details...</button>
                        <button class="prompt-starter-btn" data-prompt="Can you help me write the first chapter of a sci-fi mystery?">Help me write a chapter</button>
                        <button class="prompt-starter-btn" data-prompt="What are the essential steps to publishing a book?">Steps to publish a book</button>
                        <button class="prompt-starter-btn" data-prompt="Give me some creative ideas for a fantasy novel.">Brainstorm fantasy ideas</button>
                    </div>
                </div>
            ` }]
        };
    } else {
        return;
    }

    const newChatSession = createNewChat();
    newChatSession.messages = [initialMessage];
    newChatSession.title = chatTitle;

    setChats(prev => ({ ...prev, [newId]: newChatSession }));
    setChatOrder(prev => [newId, ...prev]);
    setActiveChatId(newId);
  }, [createNewChat]);

  useEffect(() => {
    const loadChats = async () => {
      try {
        await checkApiKey();
        const storedChatsJSON = localStorage.getItem('gemini_chats');
        const storedChatOrderJSON = localStorage.getItem('gemini_chat_order');
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

        if (storedChatsJSON && storedChatOrderJSON) {
          const storedChats = JSON.parse(storedChatsJSON);
          const restoredChats: { [id: string]: ChatSession } = {};

          for (const id in storedChats) {
            const chatData = storedChats[id];
            restoredChats[id] = {
              ...chatData,
              chatInstance: ai.chats.create({
                model: chatData.model,
                config: getConfigForModel(chatData.model),
                history: chatData.messages,
              }),
            };
          }
          
          const restoredChatOrder = JSON.parse(storedChatOrderJSON);

          if (restoredChatOrder.length > 0) {
              setChats(restoredChats);
              setChatOrder(restoredChatOrder);
              setActiveChatId(restoredChatOrder[0]);
          } else {
              handleNewChat();
          }
        } else {
          handleNewChat();
        }
      } catch (error) {
        console.error("Failed to load chats from localStorage:", error);
        handleNewChat();
      } finally {
          isInitialLoad.current = false;
      }
    };
    loadChats();
  }, [checkApiKey, handleNewChat]);

  useEffect(() => {
    if (isInitialLoad.current) return;

    try {
        const serializableChats: { [id: string]: Omit<ChatSession, 'chatInstance'> } = {};
        for (const id in chats) {
            if (Object.prototype.hasOwnProperty.call(chats, id)) {
                const { chatInstance, ...rest } = chats[id];
                serializableChats[id] = rest;
            }
        }
        localStorage.setItem('gemini_chats', JSON.stringify(serializableChats));
        localStorage.setItem('gemini_chat_order', JSON.stringify(chatOrder));
    } catch (error) {
        console.error("Failed to save chats to localStorage:", error);
    }
  }, [chats, chatOrder]);

  useEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = mainContentRef.current.scrollHeight;
    }
  }, [chats[activeChatId || '']?.messages]);
  
  const getFriendlyErrorMessage = (error: unknown): { message: string, resetKey: boolean } => {
    const errorString = error instanceof Error ? error.message : String(error);

    if (errorString.includes('resourcemanager.projects.get')) {
        return {
            message: marked(`
### Permission Denied
It looks like there's a permission issue with your Google Cloud project.
**Error Details:** You are missing the \`resourcemanager.projects.get\` permission.
**How to fix this:**
*   **Check IAM Roles:** Ensure your account has a role like "Project Viewer" or a custom role that includes the required permission for the selected project.
*   **Enable API:** Make sure the Gemini API is enabled in your Google Cloud project.
*   **Select a Different Project:** If you have access to other projects, you can try selecting a different one.
You can use the [Google Cloud IAM Troubleshooter](https://console.cloud.google.com/iam-admin/troubleshooter) to diagnose the issue further.
            `) as string,
            resetKey: false,
        };
    }

    if (errorString.includes("Requested entity was not found.") || errorString.toLowerCase().includes("api key not valid")) {
         return {
            message: marked(`
### API Key Invalid
The API key you've selected is either invalid or the associated project could not be found.
Please click the "Select Project API Key" button below to choose a valid project.
            `) as string,
            resetKey: true,
        };
    }
    
    // Default generic error
    return {
        message: marked('An unexpected error occurred.\n\n**Details:**\n```\n' + errorString + '\n```') as string,
        resetKey: false
    };
  };

  const handleApiError = useCallback((
    err: unknown,
    chatId: string,
    messagesBeforeRequest: ChatMessage[],
    userMessage: ChatMessage
  ) => {
    const { message, resetKey } = getFriendlyErrorMessage(err);
    if (resetKey) {
      setHasSelectedApiKey(false);
    }
    
    const errorResponseMessage: ChatMessage = { role: 'model', parts: [{ text: message }] };
    const finalMessages = [...messagesBeforeRequest, userMessage, errorResponseMessage];
    setChats(prev => ({
      ...prev,
      [chatId]: {
        ...prev[chatId],
        messages: finalMessages
      }
    }));
  }, []);

  const handleSendMessage = useCallback(async (currentPrompt: string, optionalChatId?: string, optionalChatSession?: ChatSession) => {
    const chatId = optionalChatId || activeChatId;
    if (isLoading || (!currentPrompt.trim()) || !chatId) return;

    setIsLoading(true);
    const currentChat = optionalChatSession || chats[chatId];

    if (!currentChat) {
      console.error(`handleSendMessage: chat session not found for ID "${chatId}"`);
      setIsLoading(false);
      return;
    }

    const userMessageParts: MessagePart[] = [];
    if (currentPrompt.trim()) {
      userMessageParts.push({ text: currentPrompt });
    }

    const userMessage: ChatMessage = { role: 'user', parts: userMessageParts };
    const loadingMessageText = 'loading'; // Simplified for now
    const loadingMessage: ChatMessage = { role: 'model', parts: [{ text: loadingMessageText }] };
    
    // If the chat has a tool-intro message, replace it instead of appending
    const messagesBeforeRequest = currentChat.messages[0]?.type === 'tool-intro'
        ? []
        : currentChat.messages;
    
    const updatedMessages = [...messagesBeforeRequest, userMessage, loadingMessage];

    setChats(prev => ({ ...prev, [chatId]: { ...currentChat, messages: updatedMessages } }));

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
      let response;
      let modelResponseParts: MessagePart[] = [];
      let modelResponseSources: GroundingSource[] | undefined = undefined;

      response = await currentChat.chatInstance.sendMessage({ message: userMessageParts });
      modelResponseParts = [{ text: marked(response.text || "") as string }];

      const modelResponseMessage: ChatMessage = { role: 'model', parts: modelResponseParts, sources: modelResponseSources };
      const finalMessages = [...messagesBeforeRequest, userMessage, modelResponseMessage];
      
      const newTitle = messagesBeforeRequest.length === 0 && currentChat.title === "New Chat"
        ? currentPrompt.substring(0, 35) + (currentPrompt.length > 35 ? '...' : '')
        : currentChat.title;

      setChats(prev => ({ ...prev, [chatId]: { ...prev[chatId], title: newTitle, messages: finalMessages } }));

    } catch (err) {
      handleApiError(err, chatId, messagesBeforeRequest, userMessage);
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId, chats, isLoading, handleApiError]);


  const handleModelChange = useCallback((newModel: ModelType) => {
    if (!activeChatId) return;
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });
    const currentChat = chats[activeChatId];
    if (currentChat.model === newModel) {
      return;
    }

    const newChatInstance = ai.chats.create({
      model: newModel,
      config: getConfigForModel(newModel),
      history: currentChat.messages,
    });

    setChats(prev => ({
      ...prev,
      [activeChatId]: {
        ...currentChat,
        model: newModel,
        chatInstance: newChatInstance,
      }
    }));
  }, [activeChatId, chats]);

  const handleStartEdit = useCallback((index: number) => {
    if (!activeChatId) return;
    const messageToEdit = chats[activeChatId].messages[index];
    const textPart = messageToEdit.parts.find(p => p.text)?.text || "";
    setEditingMessageIndex(index);
    setEditingText(textPart);
  }, [activeChatId, chats]);

  const handleCancelEdit = useCallback(() => {
    setEditingMessageIndex(null);
    setEditingText("");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (editingMessageIndex === null || !activeChatId) return;

    setIsLoading(true);
    const currentChat = chats[activeChatId];
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

    const originalMessage = currentChat.messages[editingMessageIndex];
    const updatedParts: MessagePart[] = originalMessage.parts
      .filter(p => p.inlineData)
      .concat([{ text: editingText }]); 

    const updatedUserMessage: ChatMessage = { role: 'user', parts: updatedParts };
    const truncatedMessages = currentChat.messages.slice(0, editingMessageIndex);
    const newHistory = [...truncatedMessages, updatedUserMessage];

    const loadingMessage: ChatMessage = { role: 'model', parts: [{ text: 'loading' }] };
    setChats(prev => ({
      ...prev,
      [activeChatId]: {
        ...currentChat,
        messages: [...newHistory, loadingMessage],
      }
    }));

    setEditingMessageIndex(null);
    setEditingText("");

    try {
      const newChatInstance = ai.chats.create({
        model: currentChat.model,
        config: getConfigForModel(currentChat.model),
        history: truncatedMessages,
      });

      const response = await newChatInstance.sendMessage({ message: updatedUserMessage.parts });
      const modelResponseParts: MessagePart[] = [{ text: marked(response.text || "") as string }];
      const modelResponseMessage: ChatMessage = { role: 'model', parts: modelResponseParts };
      const finalMessages = [...newHistory, modelResponseMessage];

      setChats(prev => ({
        ...prev,
        [activeChatId]: {
          ...prev[activeChatId],
          messages: finalMessages,
          chatInstance: newChatInstance,
        }
      }));
    } catch (err) {
      handleApiError(err, activeChatId, truncatedMessages, updatedUserMessage);
    } finally {
      setIsLoading(false);
    }
  }, [activeChatId, chats, editingMessageIndex, editingText, handleApiError]);

  const handleFeedback = useCallback((index: number, type: 'liked' | 'disliked') => {
    if (!activeChatId) return;
    setFeedback(prev => {
      const currentChatFeedback = prev[activeChatId] || {};
      const newFeedback = currentChatFeedback[index] === type ? null : type;
      return {
        ...prev,
        [activeChatId]: {
          ...currentChatFeedback,
          [index]: newFeedback
        }
      };
    });
  }, [activeChatId]);

  const handleCopy = useCallback((textToCopy: string, index: number) => {
    const plainText = textToCopy.replace(/<[^>]*>?/gm, '');
    navigator.clipboard.writeText(plainText).then(() => {
      setCopiedMessageIndex(index);
      setTimeout(() => setCopiedMessageIndex(null), 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
      alert('Failed to copy text.');
    });
  }, []);

  const handleShare = useCallback(async (textToShare: string) => {
    const plainText = textToShare.replace(/<[^>]*>?/gm, '');
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Gemini Response',
          text: plainText,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      alert('Web Share API is not supported in your browser.');
    }
  }, []);

  const handleListen = useCallback((textToSpeak: string, index: number) => {
    const plainText = textToSpeak.replace(/<[^>]*>?/gm, '');
    const synth = window.speechSynthesis;

    if (speakingMessageIndex === index) {
      synth.cancel();
      setSpeakingMessageIndex(null);
      return;
    }

    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.onend = () => {
      setSpeakingMessageIndex(null);
    };
    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setSpeakingMessageIndex(null);
    };

    synth.speak(utterance);
    setSpeakingMessageIndex(index);
    setMoreOptionsMenuIndex(null);
  }, [speakingMessageIndex]);

  const handleHistoryMenuToggle = useCallback((e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    setHistoryMenuChatId(prev => (prev === chatId ? null : chatId));
  }, []);

  const handleStartRename = useCallback((chatId: string) => {
    setRenamingChatId(chatId);
    setRenameText(chats[chatId].title);
    setHistoryMenuChatId(null);
  }, [chats]);

  const handleCancelRename = useCallback(() => {
    setRenamingChatId(null);
    setRenameText("");
  }, []);

  const handleSaveRename = useCallback((chatId: string) => {
    if (!renameText.trim()) return;
    setChats(prev => ({
      ...prev,
      [chatId]: { ...prev[chatId], title: renameText.trim() }
    }));
    setRenamingChatId(null);
    setRenameText("");
  }, [renameText]);

  const handleShareChat = useCallback(async (chatId: string) => {
    const chat = chats[chatId];
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Gemini Chat: ${chat.title}`,
          text: `Check out this conversation: ${chat.title}`,
        });
      } catch (error) { console.error('Error sharing chat:', error); }
    } else {
      alert('Sharing is not supported on this browser.');
    }
    setHistoryMenuChatId(null);
  }, [chats]);

  const handleDeleteChat = useCallback((chatIdToDelete: string) => {
    if (window.confirm("Are you sure you want to delete this chat?")) {
      setChats(prev => {
        const newChats = { ...prev };
        delete newChats[chatIdToDelete];
        return newChats;
      });
      const newChatOrder = chatOrder.filter(id => id !== chatIdToDelete);
      setChatOrder(newChatOrder);

      if (activeChatId === chatIdToDelete) {
        if (newChatOrder.length > 0) {
          setActiveChatId(newChatOrder[0]);
        } else {
          const newId = handleNewChat();
          setActiveChatId(newId);
        }
      }
    }
    setHistoryMenuChatId(null);
  }, [activeChatId, chatOrder, handleNewChat]);

  const handleExplorePromptClick = useCallback((promptText: string, setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>) => {
    setActiveView('chat');
    const newId = Date.now().toString();
    const newChat = createNewChat();

    setChats(prev => ({ ...prev, [newId]: newChat }));
    setChatOrder(prev => [newId, ...prev]);
    setActiveChatId(newId);

    // Using a timeout to ensure state update for activeChatId propagates before sendMessage uses it
    setTimeout(() => {
        handleSendMessage(promptText, newId, newChat);
    }, 0);
  }, [createNewChat, handleSendMessage]);

  return {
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
  };
};