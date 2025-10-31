import React from 'react';
import { LearningThread } from '../types';
import { NewChatIcon, TrashIcon } from './icons';

interface HistorySidebarProps {
  threads: LearningThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  onDeleteThread: (id: string) => void;
  isOpen: boolean;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  onDeleteThread,
  isOpen,
}) => {
  return (
    <aside
      className={`absolute z-20 md:relative bg-gray-900/80 backdrop-blur-md border-r border-gray-700 w-64 md:w-72 flex-shrink-0 flex flex-col transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0 h-full`}
    >
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[var(--primary)] rounded-lg hover:opacity-90 transition-opacity"
        >
          <NewChatIcon className="h-5 w-5" />
          New Study Session
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        <h2 className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">History</h2>
        <ul>
          {threads.map((thread) => (
            <li key={thread.id}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectThread(thread.id);
                }}
                className={`flex items-center justify-between p-2 rounded-md text-sm transition-colors group ${
                  activeThreadId === thread.id
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span className="truncate flex-1 pr-2">{thread.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete this chat?')) {
                        onDeleteThread(thread.id);
                    }
                  }}
                  className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete chat"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center">Your learning journey, saved.</p>
      </div>
    </aside>
  );
};

export default HistorySidebar;
