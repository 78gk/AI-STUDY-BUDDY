import React from 'react';
import { ChatMessage } from '../types';
import { BotIcon, UserIcon } from './icons';

interface ChatBubbleProps {
  message: ChatMessage;
}

const getContrastingTextColor = (hex: string): string => {
  if (!hex || hex.length !== 7) return 'var(--bot-bubble-text)';
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return (yiq >= 128) ? '#000000' : '#FFFFFF';
};

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isModel = message.role === 'model';
  const isModelWithColor = isModel && message.color;

  const wrapperClasses = `flex items-start gap-3 md:gap-4 my-4 ${
    isUser ? 'justify-end' : 'justify-start'
  }`;
  
  const bubbleClasses = `max-w-xl p-4 rounded-2xl shadow-lg ${
    isUser
      ? 'bg-[var(--user-bubble)] text-[var(--user-bubble-text)] rounded-br-none'
      : isModelWithColor
      ? 'rounded-bl-none'
      : 'bg-[var(--bot-bubble)] text-[var(--bot-bubble-text)] rounded-bl-none'
  }`;
  
  const textClasses = "whitespace-pre-wrap prose prose-invert prose-p:my-0 prose-headings:my-2";

  const bubbleStyle: React.CSSProperties = {};
  if (isModelWithColor) {
      bubbleStyle.backgroundColor = message.color;
      bubbleStyle.color = getContrastingTextColor(message.color!);
  }

  const icon = isUser ? (
    <UserIcon className="h-8 w-8 text-[var(--user-icon)] bg-gray-800 p-1.5 rounded-full" />
  ) : (
    <BotIcon className="h-8 w-8 text-[var(--bot-icon)] bg-gray-800 p-1.5 rounded-full" />
  );

  return (
    <div className={wrapperClasses}>
      {!isUser && icon}
      <div className={bubbleClasses} style={bubbleStyle}>
        <p className={textClasses}>{message.text}</p>
      </div>
      {isUser && icon}
    </div>
  );
};

export default ChatBubble;
