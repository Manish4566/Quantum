
import React from 'react';
import { ActiveView, ChatSession } from '../utils/types';
import { MenuIcon, NewChatIcon, ExploreIcon, LiveIcon, SettingsIcon, SearchIcon, MoreIcon, EditIcon, SaveIcon, TrashIcon, QuantumVisionIcon } from './Icons';
import { DropdownMenu } from './DropdownMenu';

interface SidebarProps {
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  handleNewChat: () => string;
  setActiveView: React.Dispatch<React.SetStateAction<ActiveView>>;
  activeChatId: string | null;
  chats: { [id: string]: ChatSession };
  filteredChatOrder: string[];
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  renamingChatId: string | null;
  renameText: string;
  setRenameText: React.Dispatch<React.SetStateAction<string>>;
  handleSaveRename: (chatId: string) => void;
  handleCancelRename: () => void;
  historyMenuChatId: string | null;
  handleHistoryMenuToggle: (e: React.MouseEvent, chatId: string) => void;
  handleShareChat: (chatId: string) => Promise<void>;
  handleStartRename: (chatId: string) => void;
  handleDeleteChat: (chatIdToDelete: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  handleNewChat,
  setActiveView,
  activeChatId,
  chats,
  filteredChatOrder,
  searchQuery,
  setSearchQuery,
  renamingChatId,
  renameText,
  setRenameText,
  handleSaveRename,
  handleCancelRename,
  historyMenuChatId,
  handleHistoryMenuToggle,
  handleShareChat,
  handleStartRename,
  handleDeleteChat,
}) => {
  return (
    <aside className={`sidebar ${isSidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        <button className="sidebar-btn" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} aria-label="Toggle sidebar">
          <MenuIcon />
        </button>
        <button className="sidebar-btn" onClick={handleNewChat}>
          <NewChatIcon /> <span>New Chat</span>
        </button>
        <button className="sidebar-btn" onClick={() => setActiveView('explore')}>
          <ExploreIcon /> <span>Explore</span>
        </button>
        <button className="sidebar-btn" onClick={() => setActiveView('live-chat')}>
          <LiveIcon /> <span>Live Conversation</span>
        </button>
        <button className="sidebar-btn" onClick={() => setActiveView('quantum')}>
          <QuantumVisionIcon /> <span>Quantum</span>
        </button>
         <div className="search-bar-container">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search"
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {filteredChatOrder.map(id => (
          <div key={id} className={`history-item-wrapper ${id === activeChatId ? 'active' : ''}`}>
            <div
              role="button"
              tabIndex={0}
              className={`sidebar-btn history-item`}
              onClick={() => { if (renamingChatId !== id) { setActiveChatId(id); setActiveView('chat'); } }}
              onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                      if (renamingChatId !== id) { setActiveChatId(id); setActiveView('chat'); }
                  }
              }}
              title={chats[id]?.title}
            >
              {renamingChatId === id ? (
                <div className="rename-container">
                  <input
                    type="text"
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveRename(id);
                      if (e.key === 'Escape') handleCancelRename();
                    }}
                    autoFocus
                  />
                  <button className="icon-btn" onClick={(e) => { e.stopPropagation(); handleSaveRename(id); }}><SaveIcon /></button>
                  <button className="icon-btn" onClick={(e) => { e.stopPropagation(); handleCancelRename(); }}><CancelIcon /></button>
                </div>
              ) : (
                <>
                  <span>{chats[id]?.title}</span>
                  <div className="history-item-menu-container">
                    <button className="icon-btn more-btn" onClick={(e) => handleHistoryMenuToggle(e, id)} aria-label="Chat options">
                        <MoreIcon />
                    </button>
                    {historyMenuChatId === id && (
                      <DropdownMenu menuRef={null} buttonRef={null} className="history-menu">
                        <button type="button" className="menu-item" onClick={(e) => { e.stopPropagation(); handleShareChat(id); }}>
                          <ShareIcon /><span>Share</span>
                        </button>
                        <button type="button" className="menu-item" onClick={(e) => { e.stopPropagation(); handleStartRename(id); }}>
                          <EditIcon /><span>Rename</span>
                        </button>
                        <button type="button" className="menu-item" onClick={(e) => { e.stopPropagation(); handleDeleteChat(id); }}>
                          <TrashIcon /><span>Delete</span>
                        </button>
                      </DropdownMenu>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="sidebar-bottom">
        <button className="sidebar-btn" aria-label="Settings">
          <SettingsIcon /> <span>Settings</span>
        </button>
      </div>
    </aside>
  );
};
