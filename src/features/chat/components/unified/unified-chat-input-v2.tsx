"use client";

import {
  ReactNode,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';
import clsx from 'clsx';
import {
  Editable,
  withReact,
  useSlate,
  Slate,
  RenderLeafProps,
  RenderElementProps,
} from 'slate-react';
import {
  Editor,
  Transforms,
  createEditor,
  Descendant as SlateDescendant,
  Element as SlateElement,
  Text,
} from 'slate';
import isHotkey from 'is-hotkey';
import { withHistory } from 'slate-history';
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useUnifiedChat } from "../../context/chat-context";
import { toast } from "sonner";

// Icons
import Bold from './icons/Bold';
import BulletedList from './icons/BulletedList';
import Code from './icons/Code';
import CodeBlock from './icons/CodeBlock';
import Emoji from './icons/Emoji';
import EmojiPickerV2 from './emoji-picker-v2';
import Formatting from './icons/Formatting';
import Italic from './icons/Italic';
import Link from './icons/Link';
import Mentions from './icons/Mentions';
import Microphone from './icons/Microphone';
import NumberedList from './icons/NumberedList';
import Plus from './icons/Plus';
import Quote from './icons/Quote';
import Strikethrough from './icons/Strikethrough';
import SlashBox from './icons/SlashBox';
import Video from './icons/Video';
import Send from './icons/Send';
import CaretDown from './icons/CaretDown';

type Descendant = Omit<SlateDescendant, 'children'> & {
  children: (
    | { text: string }
    | { text: string; bold: boolean }
    | { text: string; italic: boolean }
    | { text: string; code: boolean }
    | { text: string; underline: boolean }
    | { text: string; strikethrough: boolean }
  )[];
  url?: string;
  type: string;
};

const HOTKEYS: { [key: string]: string } = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
};

const LIST_TYPES = ['numbered-list', 'bulleted-list'];

const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: '' }],
  },
];

interface ChatInputProps {
  channelId: Id<"channels">;
  parentId?: Id<"channelMessages">;
  placeholder?: string;
}

const UnifiedChatInputV2 = ({ channelId, parentId, placeholder }: ChatInputProps) => {
  const { teamId } = useUnifiedChat();
  const channel = useQuery(api.teamChat.getChannel, { id: channelId });
  const sendMessage = useMutation(api.teamChat.sendMessage);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isFormattingVisible, setIsFormattingVisible] = useState(true);

  const renderElement = useCallback(
    (props: RenderElementProps) => <Element {...props} />,
    []
  );
  const renderLeaf = useCallback(
    (props: RenderLeafProps) => <Leaf {...props} />,
    []
  );
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const serializeToMarkdown = (nodes: any[]): string => {
    return nodes.map((n) => serializeNode(n)).join('\n');
  };

  const serializeNode = (
    node: any,
    parentType: string | null = null,
    indentation: string = ''
  ): string => {
    if (Text.isText(node)) {
      let text = node.text;
      const formattedNode = node as any;
      if (formattedNode.bold) text = `**${text}**`;
      if (formattedNode.italic) text = `*${text}*`;
      if (formattedNode.strikethrough) text = `~~${text}~~`;
      if (formattedNode.code) text = `\`${text}\``;
      return text;
    }

    const children: string = node.children
      .map((n: any) => serializeNode(n, node.type, indentation))
      .join('');

    switch (node.type) {
      case 'paragraph':
        return `${children}`;
      case 'block-quote':
        return `> ${children}`;
      case 'bulleted-list':
      case 'numbered-list':
        return `${children}`;
      case 'list-item': {
        const prefix = parentType === 'numbered-list' ? '1. ' : '- ';
        return `${indentation}${prefix}${children}\n`;
      }
      case 'code-block':
        return `\`\`\`\n${children}\n\`\`\``;
      default:
        return `${children}`;
    }
  };

  const handleSubmit = async () => {
    const text = serializeToMarkdown(editor.children).trim();
    if (text) {
      try {
        await sendMessage({
          channelId,
          body: text,
          parentId,
          type: text.startsWith("/ai") ? "ai" : "text"
        });
        
        // Reset editor
        Transforms.delete(editor, {
          at: {
            anchor: Editor.start(editor, []),
            focus: Editor.end(editor, []),
          },
        });
        // Ensure at least one paragraph remains
        if (editor.children.length === 0) {
          Transforms.insertNodes(editor, initialValue);
        }
      } catch (error) {
        toast.error("Error sending message");
      }
    }
  };

  return (
    <div className="px-4 pb-4">
      <Slate editor={editor} initialValue={initialValue}>
        <div className="group relative rounded-lg border border-[#565856] has-[:focus]:border-[#868686] bg-[#22252a] overflow-hidden transition-all shadow-xl">
          <div className="flex flex-col">
            {/* Formatting Toolbar */}
            {isFormattingVisible && (
              <div className="flex items-center p-1 border-b border-[#565856]/30 bg-[#1a1d21]/50">
                <ToolbarButton
                  type="mark"
                  format="bold"
                  icon={<Bold color="var(--icon-gray)" />}
                />
                <ToolbarButton
                  type="mark"
                  format="italic"
                  icon={<Italic color="var(--icon-gray)" />}
                />
                <ToolbarButton
                  type="mark"
                  format="strikethrough"
                  icon={<Strikethrough color="var(--icon-gray)" />}
                />
                <div className="h-4 w-[1px] mx-1 bg-[#565856]/50" />
                <ToolbarButton
                  format="none"
                  icon={<Link color="var(--icon-gray)" />}
                />
                <div className="h-4 w-[1px] mx-1 bg-[#565856]/50" />
                <ToolbarButton
                  type="block"
                  format="numbered-list"
                  icon={<NumberedList color="var(--icon-gray)" />}
                />
                <ToolbarButton
                  type="block"
                  format="bulleted-list"
                  icon={<BulletedList color="var(--icon-gray)" />}
                />
                <div className="h-4 w-[1px] mx-1 bg-[#565856]/50" />
                <ToolbarButton
                  type="block"
                  format="block-quote"
                  icon={<Quote color="var(--icon-gray)" />}
                />
                <ToolbarButton
                  type="mark"
                  format="code"
                  icon={<Code color="var(--icon-gray)" />}
                />
                <ToolbarButton
                  type="block"
                  format="code-block"
                  icon={<CodeBlock color="var(--icon-gray)" />}
                />
              </div>
            )}

            {/* Editable Area */}
            <div className="min-h-[44px] px-3 py-2.5 text-[15px] text-[#d1d2d3]">
              <Editable
                renderElement={renderElement}
                renderLeaf={renderLeaf}
                placeholder={placeholder || `Message #${channel?.name || 'channel'}`}
                className="outline-none"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    handleSubmit();
                  }
                  for (const hotkey in HOTKEYS) {
                    if (isHotkey(hotkey, event as any)) {
                      event.preventDefault();
                      const mark = HOTKEYS[hotkey];
                      toggleMark(editor, mark);
                    }
                  }
                }}
              />
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between px-2 py-1.5 bg-[#1a1d21]/30">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 rounded hover:bg-[#565856]/50 transition-colors"
                >
                  <Plus size={18} color="var(--icon-gray)" />
                  <input type="file" ref={fileInputRef} className="hidden" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormattingVisible(!isFormattingVisible)}
                  className={clsx(
                    "p-1.5 rounded transition-colors",
                    isFormattingVisible ? "bg-[#565856]/50 text-white" : "hover:bg-[#565856]/50"
                  )}
                >
                  <Formatting color="var(--icon-gray)" />
                </button>
                <EmojiPickerV2
                  buttonClassName="p-1.5 rounded hover:bg-[#565856]/50 transition-colors"
                  ButtonIconComponent={() => <Emoji color="var(--icon-gray)" />}
                  onEmojiSelect={(e) => {
                    Transforms.insertText(editor, e.native);
                  }}
                />
                <button className="p-1.5 rounded hover:bg-[#565856]/50 transition-colors">
                  <Mentions color="var(--icon-gray)" />
                </button>
                <div className="h-4 w-[1px] mx-1 bg-[#565856]/50" />
                <button className="p-1.5 rounded hover:bg-[#565856]/50 transition-colors">
                  <Video color="var(--icon-gray)" />
                </button>
                <button className="p-1.5 rounded hover:bg-[#565856]/50 transition-colors">
                  <Microphone color="var(--icon-gray)" />
                </button>
                <button className="p-1.5 rounded hover:bg-[#565856]/50 transition-colors">
                  <SlashBox color="var(--icon-gray)" />
                </button>
              </div>

              <div className="flex items-center">
                <button
                  onClick={handleSubmit}
                  className="flex items-center justify-center p-1.5 rounded bg-[#007a5a] hover:bg-[#148567] transition-all disabled:opacity-50 disabled:bg-[#565856]"
                >
                  <Send color="white" size={16} filled />
                </button>
                <div className="w-[1px] h-4 mx-1 bg-white/20" />
                <button className="p-1 rounded hover:bg-white/10 transition-colors">
                  <CaretDown color="var(--icon-gray)" size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </Slate>
    </div>
  );
};

// --- Helper Functions ---

const toggleBlock = (editor: Editor, format: string) => {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes((n as any).type),
    split: true,
  });
  const newProperties: Partial<SlateElement> = {
    type: isActive ? 'paragraph' : isList ? 'list-item' : format,
  } as any;
  Transforms.setNodes<SlateElement>(editor, newProperties);

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

const toggleMark = (editor: Editor, format: string) => {
  const isActive = isMarkActive(editor, format);
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

const isBlockActive = (editor: Editor, format: string) => {
  const { selection } = editor;
  if (!selection) return false;

  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as any).type === format,
    })
  );
  return !!match;
};

const isMarkActive = (editor: Editor, format: string) => {
  const marks = Editor.marks(editor) as any;
  return marks ? marks[format] === true : false;
};

// --- Render Components ---

const Element = ({ attributes, children, element }: RenderElementProps) => {
  switch ((element as any).type) {
    case 'block-quote':
      return <blockquote {...attributes} className="border-l-4 border-[#565856] pl-4 italic">{children}</blockquote>;
    case 'bulleted-list':
      return <ul {...attributes} className="list-disc pl-6">{children}</ul>;
    case 'list-item':
      return <li {...attributes}>{children}</li>;
    case 'numbered-list':
      return <ol {...attributes} className="list-decimal pl-6">{children}</ol>;
    case 'code-block':
      return (
        <pre {...attributes} className="bg-[#1a1d21] p-3 rounded-md font-mono text-sm my-2">
          <code>{children}</code>
        </pre>
      );
    default:
      return <p {...attributes}>{children}</p>;
  }
};

const Leaf = ({ attributes, children, leaf }: RenderLeafProps) => {
  if ((leaf as any).bold) {
    children = <strong>{children}</strong>;
  }
  if ((leaf as any).code) {
    children = <code className="bg-[#1a1d21] px-1 rounded font-mono text-sm">{children}</code>;
  }
  if ((leaf as any).italic) {
    children = <em>{children}</em>;
  }
  if ((leaf as any).strikethrough) {
    children = <s>{children}</s>;
  }
  return <span {...attributes}>{children}</span>;
};

interface ToolbarButtonProps {
  format: string;
  icon: ReactNode;
  type?: 'mark' | 'block';
}

const ToolbarButton = ({ format, icon, type }: ToolbarButtonProps) => {
  const editor = useSlate();
  const isActive =
    type === 'block'
      ? isBlockActive(editor, format)
      : isMarkActive(editor, format);

  return (
    <button
      type="button"
      className={clsx(
        'p-1.5 rounded transition-colors',
        isActive ? 'bg-[#565856]/50 text-white shadow-inner' : 'hover:bg-[#565856]/30 text-[#d1d2d3]'
      )}
      onClick={(e) => {
        e.preventDefault();
        if (type === 'block') {
          toggleBlock(editor, format);
        } else if (type === 'mark') {
          toggleMark(editor, format);
        }
      }}
    >
      {icon}
    </button>
  );
};

export default UnifiedChatInputV2;
