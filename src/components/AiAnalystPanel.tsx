import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bot,
  Loader2,
  Send,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { AI_UI_STRINGS } from '../i18n/aiStrings';
import { AiChatMessage } from '../services/aiClient';

interface AiAnalystPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: AiChatMessage[];
  isStreaming: boolean;
  error: string | null;
  activeViewLabel: string;
  focusedAssetTag?: string;
  knownAssetTags: string[];
  onClearFocusedAsset: () => void;
  onSendMessage: (text: string) => void;
  onStopStreaming: () => void;
  onClearChat: () => void;
  onOpenProcedure: (code: string) => void;
  onOpenAssetInLab: (tag: string) => void;
}

const PROC_PATTERN = /\bIAGS-(?:0[1-9]|1[0-5])\b/g;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface InlineRendererProps {
  text: string;
  assetTagsSet: Set<string>;
  assetPattern: RegExp | null;
  onOpenProcedure: (code: string) => void;
  onOpenAssetInLab: (tag: string) => void;
}

const RichInlineText: React.FC<InlineRendererProps> = ({
  text,
  assetTagsSet,
  assetPattern,
  onOpenProcedure,
  onOpenAssetInLab,
}) => {
  // Split first by **bold** and `code` tokens
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  const renderInteractiveSegment = (segment: string, keyPrefix: string) => {
    const combinedPattern = assetPattern
      ? new RegExp(`(\\bIAGS-(?:0[1-9]|1[0-5])\\b|${assetPattern.source})`, 'g')
      : new RegExp(`(${PROC_PATTERN.source})`, 'g');

    const subParts = segment.split(combinedPattern);
    return subParts.map((part, idx) => {
      if (!part) return null;
      if (/^IAGS-(?:0[1-9]|1[0-5])$/.test(part)) {
        return (
          <button
            key={`${keyPrefix}-p-${idx}`}
            type="button"
            onClick={() => onOpenProcedure(part)}
            className="mx-0.5 inline-flex items-center gap-0.5 border-b border-blue-500/60 font-mono text-[11px] font-semibold text-blue-700 hover:border-blue-700 hover:text-blue-900 dark:border-sky-400/60 dark:text-sky-400 dark:hover:text-sky-200"
          >
            {part}
            <ArrowUpRight className="h-2.5 w-2.5" />
          </button>
        );
      }
      if (assetTagsSet.has(part)) {
        return (
          <button
            key={`${keyPrefix}-a-${idx}`}
            type="button"
            onClick={() => onOpenAssetInLab(part)}
            className="mx-0.5 inline-flex items-center gap-0.5 border-b border-slate-400/70 font-mono text-[11px] font-semibold text-slate-900 hover:border-blue-600 hover:text-blue-700 dark:border-slate-500 dark:text-slate-100 dark:hover:border-sky-400 dark:hover:text-sky-300"
          >
            {part}
          </button>
        );
      }
      return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={`b-${idx}`} className="font-semibold text-slate-900 dark:text-white">
              {renderInteractiveSegment(part.slice(2, -2), `b-${idx}`)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          const inner = part.slice(1, -1);
          if (/^IAGS-(?:0[1-9]|1[0-5])$/.test(inner)) {
            return (
              <button
                key={`cp-${idx}`}
                type="button"
                onClick={() => onOpenProcedure(inner)}
                className="mx-0.5 inline-flex items-center gap-0.5 bg-blue-50 px-1 py-0.5 font-mono text-[11px] font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-sky-300 dark:hover:bg-blue-950"
              >
                {inner}
                <ArrowUpRight className="h-2.5 w-2.5" />
              </button>
            );
          }
          if (assetTagsSet.has(inner)) {
            return (
              <button
                key={`ca-${idx}`}
                type="button"
                onClick={() => onOpenAssetInLab(inner)}
                className="mx-0.5 inline-flex items-center bg-slate-100 px-1 py-0.5 font-mono text-[11px] font-semibold text-slate-900 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                {inner}
              </button>
            );
          }
          return (
            <code
              key={`c-${idx}`}
              className="bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
            >
              {inner}
            </code>
          );
        }
        return (
          <React.Fragment key={`r-${idx}`}>
            {renderInteractiveSegment(part, `r-${idx}`)}
          </React.Fragment>
        );
      })}
    </>
  );
};

interface MarkdownBlockProps {
  content: string;
  assetTagsSet: Set<string>;
  assetPattern: RegExp | null;
  onOpenProcedure: (code: string) => void;
  onOpenAssetInLab: (tag: string) => void;
}

const SafeMarkdownContent: React.FC<MarkdownBlockProps> = ({
  content,
  assetTagsSet,
  assetPattern,
  onOpenProcedure,
  onOpenAssetInLab,
}) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (keySuffix: number) => {
    if (!listItems) return;
    const Tag = listItems.ordered ? 'ol' : 'ul';
    elements.push(
      <Tag
        key={`list-${keySuffix}`}
        className={`my-1.5 space-y-1 pl-4 text-xs leading-relaxed ${
          listItems.ordered ? 'list-decimal' : 'list-disc'
        }`}
      >
        {listItems.items.map((item, idx) => (
          <li key={idx} className="text-slate-700 dark:text-slate-200">
            <RichInlineText
              text={item}
              assetTagsSet={assetTagsSet}
              assetPattern={assetPattern}
              onOpenProcedure={onOpenProcedure}
              onOpenAssetInLab={onOpenAssetInLab}
            />
          </li>
        ))}
      </Tag>
    );
    listItems = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList(idx);
      elements.push(
        <h4
          key={`h-${idx}`}
          className="mt-2.5 mb-1 font-display text-xs font-bold tracking-tight text-slate-900 first:mt-0 dark:text-white"
        >
          <RichInlineText
            text={headingMatch[2]}
            assetTagsSet={assetTagsSet}
            assetPattern={assetPattern}
            onOpenProcedure={onOpenProcedure}
            onOpenAssetInLab={onOpenAssetInLab}
          />
        </h4>
      );
      return;
    }

    const unorderedMatch = line.match(/^[-*•]\s+(.+)$/);
    if (unorderedMatch) {
      if (!listItems || listItems.ordered) {
        flushList(idx);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(unorderedMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(idx);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(idx);
    elements.push(
      <p key={`p-${idx}`} className="my-1.5 text-xs leading-relaxed text-slate-700 first:mt-0 dark:text-slate-200">
        <RichInlineText
          text={line}
          assetTagsSet={assetTagsSet}
          assetPattern={assetPattern}
          onOpenProcedure={onOpenProcedure}
          onOpenAssetInLab={onOpenAssetInLab}
        />
      </p>
    );
  });

  flushList(lines.length + 1);

  return <div>{elements}</div>;
};

export const AiAnalystPanel: React.FC<AiAnalystPanelProps> = ({
  isOpen,
  onClose,
  messages,
  isStreaming,
  error,
  activeViewLabel,
  focusedAssetTag,
  knownAssetTags,
  onClearFocusedAsset,
  onSendMessage,
  onStopStreaming,
  onClearChat,
  onOpenProcedure,
  onOpenAssetInLab,
}) => {
  const { locale } = useI18n();
  const ai = AI_UI_STRINGS[locale];
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const assetTagsSet = useMemo(() => new Set(knownAssetTags), [knownAssetTags]);
  const assetPattern = useMemo(() => {
    if (knownAssetTags.length === 0) return null;
    const escaped = knownAssetTags.map(escapeRegex).join('|');
    return new RegExp(`\\b(?:${escaped})\\b`);
  }, [knownAssetTags]);

  useEffect(() => {
    if (!isOpen) return;
    const node = scrollRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages, isStreaming, isOpen]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isStreaming) return;
    setDraft('');
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile / Tablet backdrop (< xl) */}
      <div
        className="fixed inset-0 z-30 bg-slate-950/50 xl:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Docked Right-Hand AI Analyst Panel */}
      <aside
        aria-label={ai.panel.title}
        className="fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-slate-200/80 bg-white/95 backdrop-blur-xl transition-colors duration-200 dark:border-cyan-500/20 dark:bg-[#060f1d]/95 sm:w-[420px] xl:top-16 xl:z-30"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 px-4 py-3 dark:border-cyan-500/15">
          <div className="flex min-w-0 items-start gap-2.5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-teal-600/20 bg-teal-700 text-white dark:border-cyan-400/30 dark:bg-cyan-500 dark:text-slate-950">
              <Bot className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                  {ai.panel.title}
                </h2>
                <span className="font-mono text-[10px] font-semibold text-teal-700 dark:text-cyan-400">
                  {ai.versionBadge}
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {ai.panel.subtitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onClearChat}
                disabled={isStreaming}
                title={ai.panel.clearChat}
                aria-label={ai.panel.clearChat}
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 dark:border-cyan-500/20 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              title={ai.panel.closePanel}
              aria-label={ai.panel.closePanel}
              className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-cyan-500/20 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Active Context Strip (Unboxed typographic metadata, zero pills) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/90 px-4 py-2 font-mono text-[10.5px] text-slate-600 dark:border-cyan-500/15 dark:bg-[#050b14]/85 dark:text-slate-400">
          <div className="flex min-w-0 items-center gap-1.5 truncate">
            <span className="uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {ai.panel.contextLabel}:
            </span>
            <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
              {activeViewLabel}
            </span>
          </div>

          {focusedAssetTag && (
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-400 dark:text-slate-500">
                {ai.panel.focusedAssetLabel}:
              </span>
              <button
                type="button"
                onClick={() => onOpenAssetInLab(focusedAssetTag)}
                className="font-semibold text-teal-700 hover:underline dark:text-cyan-400"
              >
                {focusedAssetTag}
              </button>
              <button
                type="button"
                onClick={onClearFocusedAsset}
                aria-label="Clear focused asset"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>

        {/* Conversation Body */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-cyan-500/15 dark:bg-[#081322]/75">
                <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-white">
                  {ai.panel.emptyTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {ai.panel.emptyBody}
                </p>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {ai.panel.suggestionsTitle}
                </div>
                <div className="space-y-1.5">
                  {ai.panel.suggestions.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isStreaming}
                      onClick={() => onSendMessage(item.prompt)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200/90 bg-white px-3 py-2.5 text-left text-xs font-medium text-slate-800 transition-colors hover:border-teal-600 hover:bg-teal-50/40 dark:border-cyan-500/15 dark:bg-[#081322]/70 dark:text-slate-200 dark:hover:border-cyan-400/60 dark:hover:bg-[#0c1d33]"
                    >
                      <span className="leading-snug">{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-cyan-400" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 dark:text-slate-500">
                    <span className="font-semibold uppercase tracking-wider">
                      {isUser ? 'OT Analyst' : 'IAGS AI'}
                    </span>
                    <span className="tabular-nums">{msg.timestamp}</span>
                  </div>
                  <div
                    className={`rounded-lg border px-3 py-2.5 ${
                      isUser
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-cyan-500 dark:bg-cyan-500 dark:text-slate-950'
                        : msg.error
                        ? 'border-red-300 bg-red-50 text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200'
                        : 'border-slate-200/80 bg-slate-50/80 text-slate-800 dark:border-cyan-500/15 dark:bg-[#081322]/80 dark:text-slate-200'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-xs leading-relaxed">{msg.text}</p>
                    ) : msg.text ? (
                      <SafeMarkdownContent
                        content={msg.text}
                        assetTagsSet={assetTagsSet}
                        assetPattern={assetPattern}
                        onOpenProcedure={onOpenProcedure}
                        onOpenAssetInLab={onOpenAssetInLab}
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600 dark:text-cyan-400" />
                        <span>{ai.panel.streamingLabel}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2.5 text-xs text-red-900 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <span className="leading-snug">{error}</span>
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-slate-200/80 bg-slate-50/80 p-3 dark:border-cyan-500/15 dark:bg-[#050b14]/90"
        >
          <div className="flex flex-col gap-2">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={ai.panel.inputPlaceholder}
              className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-cyan-500/25 dark:bg-[#081322] dark:text-slate-100 dark:focus:border-cyan-400"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                {ai.panel.disclaimer}
              </span>
              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStopStreaming}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
                >
                  <Square className="h-3 w-3" />
                  {ai.panel.stopBtn}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-40 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                >
                  <Send className="h-3 w-3" />
                  {ai.panel.sendBtn}
                </button>
              )}
            </div>
          </div>
        </form>
      </aside>
    </>
  );
};
