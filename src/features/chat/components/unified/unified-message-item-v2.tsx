"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import ReactMarkdown from "react-markdown";
import { useMutation, useQuery } from "convex/react";
import { format } from "date-fns";
import { api } from "../../../../../convex/_generated/api";
import { Doc, Id } from "../../../../../convex/_generated/dataModel";
import { useUnifiedChat } from "../../context/chat-context";
import { toast } from "sonner";

// Icons
import AddReaction from "./icons/AddReaction";
import Threads from "./icons/Threads";
import Share from "./icons/Share";
import Bookmark from "./icons/Bookmark";
import MoreVert from "./icons/MoreVert";
import EmojiPickerV2 from "./emoji-picker-v2";

interface UnifiedMessageItemV2Props {
  message: Doc<"channelMessages"> & {
    user?: {
      name?: string;
      image?: string;
    };
  };
  isCompact?: boolean;
}

const UnifiedMessageItemV2 = ({ message, isCompact }: UnifiedMessageItemV2Props) => {
  const { currentUserId, setSelectedThreadId } = useUnifiedChat();
  const reactions = useQuery(api.teamChat.getReactions, { messageId: message._id });
  const toggleReaction = useMutation(api.teamChat.toggleReaction);
  
  const [isHovered, setIsHovered] = useState(false);

  const formattedTime = useMemo(() => {
    return format(new Date(message._creationTime), "h:mm a");
  }, [message._creationTime]);

  const reactionGroups = useMemo(() => {
    if (!reactions) return [];
    const groups: Record<string, { count: number; users: string[]; hasReacted: boolean }> = {};
    
    reactions.forEach((r) => {
      if (!groups[r.emoji]) {
        groups[r.emoji] = { count: 0, users: [], hasReacted: false };
      }
      groups[r.emoji].count++;
      groups[r.emoji].users.push(r.userId);
      if (r.userId === currentUserId) {
        groups[r.emoji].hasReacted = true;
      }
    });

    return Object.entries(groups).map(([emoji, data]) => ({
      emoji,
      ...data,
    }));
  }, [reactions, currentUserId]);

  const handleReactionClick = async (emoji: string) => {
    try {
      await toggleReaction({ messageId: message._id, emoji });
    } catch (error) {
      toast.error("Failed to update reaction");
    }
  };

  return (
    <div 
      className={clsx(
        "group/message relative flex px-5 py-2 hover:bg-[#22252a] transition-colors",
        isCompact ? "py-1" : "py-2"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Avatar Section */}
      {!isCompact && (
        <div className="flex shrink-0 mr-3 mt-0.5">
          <div className="w-9 h-9 rounded-md overflow-hidden bg-[#3f0e40] flex items-center justify-center text-white text-sm font-bold">
            {message.user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img 
                src={message.user.image} 
                alt={message.user?.name || "User"} 
                className="w-full h-full object-cover"
              />
            ) : (
              (message.user?.name || "U").charAt(0).toUpperCase()
            )}
          </div>
        </div>
      )}

      {/* Message Content Section */}
      <div className="flex-1 min-w-0">
        {!isCompact && (
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-black text-[15px] text-white hover:underline cursor-pointer">
              {message.user?.name || "Unknown User"}
            </span>
            <span className="text-xs text-[#ababad] mt-0.5">
              {formattedTime}
            </span>
          </div>
        )}

        <div className={clsx(
          "text-[15px] leading-normal text-[#d1d2d3] break-words",
          isCompact && "pl-12"
        )}>
          {isCompact && isHovered && (
            <span className="absolute left-0 w-12 text-center text-[10px] text-[#ababad] pt-1">
              {formattedTime}
            </span>
          )}
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                p: ({ children }) => <p className="m-0 inline">{children}</p>,
                code: ({ children }) => <code className="bg-[#1a1d21] px-1 rounded text-[#e01e5a]">{children}</code>,
                pre: ({ children }) => <pre className="bg-[#1a1d21] p-3 rounded-md my-2 overflow-x-auto border border-[#565856]/30">{children}</pre>,
                ul: ({ children }) => <ul className="list-disc pl-4 my-1">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-4 my-1">{children}</ol>,
                blockquote: ({ children }) => <blockquote className="border-l-4 border-[#565856] pl-4 italic my-1">{children}</blockquote>,
              }}
            >
              {message.body}
            </ReactMarkdown>
          </div>
        </div>

        {/* Reactions Section */}
        {reactionGroups.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {reactionGroups.map((group) => (
              <button
                key={group.emoji}
                onClick={() => handleReactionClick(group.emoji)}
                className={clsx(
                  "flex items-center gap-1.5 h-6 px-2 rounded-full border text-xs transition-colors",
                  group.hasReacted 
                    ? "bg-[#1264a3]/10 border-[#1264a3] text-[#1d9bd1]" 
                    : "bg-[#1a1d21] border-[#565856]/50 text-[#ababad] hover:border-[#ababad]"
                )}
              >
                <span>{group.emoji}</span>
                <span className={clsx(
                  "font-medium",
                  group.hasReacted ? "text-[#1d9bd1]" : "text-[#d1d2d3]"
                )}>
                  {group.count}
                </span>
              </button>
            ))}
            <EmojiPickerV2
              buttonClassName="flex items-center justify-center h-6 w-8 rounded-full bg-[#1a1d21] border border-[#565856]/50 text-[#ababad] hover:border-[#ababad] transition-colors"
              ButtonIconComponent={() => <AddReaction size={14} color="var(--icon-gray)" />}
              onEmojiSelect={(e) => handleReactionClick(e.native)}
            />
          </div>
        )}
      </div>

      {/* Hover Toolbar */}
      <div className={clsx(
        "absolute -top-4 right-5 z-20 opacity-0 group-hover/message:opacity-100 transition-opacity flex items-center bg-[#1a1d21] border border-[#565856]/50 rounded-lg p-0.5 shadow-xl"
      )}>
        <EmojiPickerV2
          buttonClassName="p-1.5 rounded hover:bg-[#565856]/30 text-[#ababad] hover:text-[#d1d2d3] transition-colors"
          ButtonIconComponent={() => <AddReaction size={18} color="var(--icon-gray)" />}
          onEmojiSelect={(e) => handleReactionClick(e.native)}
        />
        <button 
          onClick={() => setSelectedThreadId(message._id)}
          className="p-1.5 rounded hover:bg-[#565856]/30 text-[#ababad] hover:text-[#d1d2d3] transition-colors"
        >
          <Threads size={18} color="var(--icon-gray)" />
        </button>
        <button className="p-1.5 rounded hover:bg-[#565856]/30 text-[#ababad] hover:text-[#d1d2d3] transition-colors">
          <Share size={18} color="var(--icon-gray)" />
        </button>
        <button className="p-1.5 rounded hover:bg-[#565856]/30 text-[#ababad] hover:text-[#d1d2d3] transition-colors">
          <Bookmark size={18} color="var(--icon-gray)" />
        </button>
        <button className="p-1.5 rounded hover:bg-[#565856]/30 text-[#ababad] hover:text-[#d1d2d3] transition-colors">
          <MoreVert size={18} color="var(--icon-gray)" />
        </button>
      </div>
    </div>
  );
};

export default UnifiedMessageItemV2;
