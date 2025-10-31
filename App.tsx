import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { ChatMessage, LearningStyle, ColorTheme, LearningThread } from './types';
import { startChatSession, sendMessageToChat, getTopicColorTheme } from './services/geminiService';
import ChatBubble from './components/ChatBubble';
import LearningStyleSelector from './components/LearningStyleSelector';
import { SendIcon, SparklesIcon, MenuIcon } from './components/icons';
import HistorySidebar from './components/HistorySidebar';

const App: React.FC = () => {
  // State for threads and active thread
  const [threads, setThreads] = useState<LearningThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  // UI State
  const [userInput, setUserInput] = useState<string>('');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>(LearningStyle.Analogy);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // Memoize active thread for performance
  const activeThread = useMemo(
    () => threads.find(t => t.id === activeThreadId),
    [threads, activeThreadId]
  );

  // Load threads from localStorage on initial render
  useEffect(() => {
    try {
      const savedThreads = localStorage.getItem('studyBuddyThreads');
      if (savedThreads) {
        setThreads(JSON.parse(savedThreads));
      }
    } catch (e) {
      console.error("Failed to load threads from localStorage", e);
    }
  }, []);

  // Save threads to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('studyBuddyThreads', JSON.stringify(threads));
    } catch (e) {
      console.error("Failed to save threads to localStorage", e);
    }
  }, [threads]);
  
  // Effect to apply color theme based on active thread
  useEffect(() => {
    const root = document.documentElement;
    const themeToApply = activeThread?.colorTheme;
    
    if (themeToApply) {
        Object.entries(themeToApply).forEach(([key, value]) => {
            const cssVar = `--${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`;
            root.style.setProperty(cssVar, value as string);
        });
    } else {
        // Reset to default if no active thread or thread has no theme
        const defaultTheme: Partial<ColorTheme> = {
            primary: '#4f46e5', accent: '#2dd4bf', userBubble: '#4f46e5', userBubbleText: '#ffffff',
            botBubble: '#374151', botBubbleText: '#e5e7eb', gradientFrom: '#818cf8', gradientTo: '#5eead4',
            userIcon: '#818cf8', botIcon: '#2dd4bf', background: '#111827', text: '#f3f4f6',
        };
        Object.entries(defaultTheme).forEach(([key, value]) => {
            const cssVar = `--${key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}`;
            root.style.setProperty(cssVar, value as string);
        });
    }
  }, [activeThread]);

  // Effect to scroll to bottom of chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [activeThread?.messages]);

  const handleNewChat = () => {
    setActiveThreadId(null);
    setLearningStyle(LearningStyle.Analogy); // Reset learning style for new chat
    setUserInput('');
    setIsLoading(false);
    setError(null);
    setSidebarOpen(false); // Close sidebar on mobile
  };

  const handleSelectThread = (id: string) => {
    setActiveThreadId(id);
    setSidebarOpen(false); // Close sidebar on mobile
  };
  
  const handleDeleteThread = (id: string) => {
    setThreads(prev => prev.filter(t => t.id !== id));
    if (activeThreadId === id) {
        // If deleting active thread, go to new chat screen
        handleNewChat();
    }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: userInput };
    const currentInput = userInput;
    setUserInput('');
    setIsLoading(true);
    setError(null);

    let threadToUpdate: LearningThread;
    let isNewThread = false;

    if (!activeThreadId) {
        isNewThread = true;
        threadToUpdate = {
            id: Date.now().toString(),
            title: currentInput.length > 50 ? currentInput.substring(0, 47) + '...' : currentInput,
            messages: [userMessage],
            learningStyle: learningStyle,
            colorTheme: null,
        };
        // Set active thread ID immediately to show user message
        setThreads(prev => [threadToUpdate, ...prev]);
        setActiveThreadId(threadToUpdate.id);
    } else {
        threadToUpdate = { ...activeThread!, messages: [...activeThread!.messages, userMessage] };
        setThreads(prev => prev.map(t => t.id === activeThreadId ? threadToUpdate : t));
    }
    
    // Fetch theme for new threads
    if (isNewThread) {
        getTopicColorTheme(currentInput).then(theme => {
            if (theme) {
                setThreads(prev => prev.map(t => t.id === threadToUpdate.id ? { ...t, colorTheme: theme } : t));
            }
        });
    }

    try {
      // Re-create chat session with history for context
      const chatSession = startChatSession(threadToUpdate.learningStyle, threadToUpdate.messages);
      const { text: responseText, color: responseColor } = await sendMessageToChat(chatSession, currentInput);
      const modelMessage: ChatMessage = { 
        role: 'model', 
        text: responseText,
        color: responseColor || undefined,
      };

      setThreads(prev => prev.map(t =>
        t.id === threadToUpdate.id
          ? { ...t, messages: [...t.messages, modelMessage] }
          : t
      ));

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to get a response. ${errorMessage}`);
      const errorMessageObj: ChatMessage = { role: 'model', text: 'I seem to be having trouble connecting. Please check your connection and try again.' };
      setThreads(prev => prev.map(t => 
        t.id === threadToUpdate.id
          ? { ...t, messages: [...t.messages, errorMessageObj] }
          : t
      ));
    } finally {
      setIsLoading(false);
    }
  }, [userInput, isLoading, activeThreadId, activeThread, learningStyle, threads]);

  const messages = activeThread?.messages ?? [];

  return (
    <div className="flex h-screen font-sans">
      <HistorySidebar
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onNewChat={handleNewChat}
        onDeleteThread={handleDeleteThread}
        isOpen={isSidebarOpen}
      />
      <div className="flex flex-col flex-1">
        <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 shadow-md">
          <div className="container mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                    className="md:hidden text-gray-400 hover:text-white transition-colors duration-200 p-2 rounded-full hover:bg-gray-700"
                    aria-label="Toggle history"
                  >
                    <MenuIcon className="h-6 w-6"/>
                  </button>
                  <SparklesIcon className="h-8 w-8 text-[var(--accent)] transition-colors duration-500" />
                  <h1 className="text-xl md:text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[var(--gradient-from)] to-[var(--gradient-to)] transition-all duration-500">
                      {activeThread?.title || 'AI Study Buddy'}
                  </h1>
              </div>
          </div>
        </header>

        <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="container mx-auto max-w-4xl">
            {messages.length === 0 ? (
              <div className="text-center mt-16 text-gray-400">
                <SparklesIcon className="h-16 w-16 mx-auto mb-4 text-gray-600"/>
                <h2 className="text-3xl font-bold text-gray-300">Start a new study session!</h2>
                <p className="mt-2 text-lg">What concept would you like to understand today?</p>
                <p className="mt-1 text-sm">First, choose your preferred learning style below.</p>
              </div>
            ) : (
              messages.map((msg, index) => <ChatBubble key={index} message={msg} />)
            )}
            {isLoading && <ChatBubble message={{ role: 'model', text: 'Thinking...' }} />}
            {error && <div className="text-red-400 text-center my-4">{error}</div>}
          </div>
        </main>

        <footer className="bg-gray-800/50 backdrop-blur-sm p-4 border-t border-gray-700">
          <div className="container mx-auto max-w-4xl">
            <div className="mb-4">
               <LearningStyleSelector
                  selectedStyle={activeThread?.learningStyle || learningStyle}
                  onStyleChange={setLearningStyle}
                  disabled={messages.length > 0 || isLoading}
                />
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={messages.length === 0 ? "Enter a topic, e.g., 'Quantum Physics'" : "Ask a follow-up question..."}
                className="flex-1 bg-gray-700 text-gray-100 rounded-full py-3 px-5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all duration-200"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!userInput.trim() || isLoading}
                className="bg-[var(--primary)] text-white rounded-full p-3 hover:opacity-90 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] ring-offset-2 ring-offset-gray-800"
                aria-label="Send message"
              >
                <SendIcon className="h-6 w-6" />
              </button>
            </form>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
