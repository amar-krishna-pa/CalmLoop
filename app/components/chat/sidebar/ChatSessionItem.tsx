"use client";

import { AnimatePresence } from "motion/react";
import PresenceFade from "@/app/components/common/PresenceFade";
import { cn } from "@/app/lib/cn";
import formatRelativeTime from "@/app/utils/formatRelativeTime";
import Link from "next/link";
import { useRef, useState } from "react";
import { LuCheck, LuPencil, LuX } from "react-icons/lu";
import LoadingSpinner from "@/app/components/loaders/LoadingSpinner";
import type { SessionItem } from "@/app/stores/chat";
import { updateSessionTitle } from "@/app/stores/chat";

type Props = {
  chatSession: SessionItem;
  isActive: boolean;
  isDeleteMode: boolean;
  isSelected: boolean;
  onToggleSelect: () => void;
};

export default function ChatSessionItem({
  chatSession,
  isActive,
  isDeleteMode,
  isSelected,
  onToggleSelect,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function startEdit() {
    setEditValue(chatSession.title ?? "");
    setIsEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  function cancelEdit() {
    setIsEditing(false);
    setEditValue("");
  }

  async function commitEdit() {
    const trimmed = editValue.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }

    setIsSaving(true);
    const response = await fetch(`/api/chat/chat-sessions/${chatSession.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    });
    setIsSaving(false);

    if (response.ok) {
      setIsEditing(false);
      updateSessionTitle({ chatSessionId: chatSession.id, title: trimmed });
    }
  }

  const editingContent = (
    <div
      className={cn(
        "flex items-center gap-4 px-3 py-2 rounded-lg",
        isActive ? "bg-accent/10 border border-accent/20" : "bg-surface",
      )}
    >
      <input
        ref={inputRef}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitEdit();
          if (e.key === "Escape") cancelEdit();
        }}
        className="flex-1 text-sm bg-transparent text-primary min-w-0"
        autoFocus
      />
      <button
        onClick={commitEdit}
        disabled={isSaving}
        className="flex h-5 w-5 shrink-0 items-center justify-center text-muted hover:text-accent transition-colors cursor-pointer disabled:cursor-default"
      >
        {isSaving ? <LoadingSpinner size={14} /> : <LuCheck size={14} />}
      </button>
      <button
        onClick={cancelEdit}
        disabled={isSaving}
        className="shrink-0 text-muted hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:cursor-default"
      >
        <LuX size={14} />
      </button>
    </div>
  );

  const deleteContent = (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onToggleSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left cursor-pointer transition-colors duration-fast",
        isSelected
          ? "bg-accent/10 border border-accent/20"
          : "hover:bg-[var(--bg-surface)]",
      )}
    >
      <span
        className={cn(
          "shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
          isSelected
            ? "border-accent bg-accent text-on-accent"
            : "border-subtle",
        )}
      >
        {isSelected && <LuCheck size={8} />}
      </span>

      <span className="flex-1 min-w-0">
        <span className="block text-xs text-muted mb-0.5">
          {formatRelativeTime(chatSession.createdAt)}
        </span>
        <span
          className={cn(
            "block text-sm truncate",
            isSelected ? "text-accent font-medium" : "text-primary",
          )}
        >
          {chatSession.title ?? "Untitled chat"}
        </span>
      </span>
    </button>
  );

  const viewContent = (
    <div className="relative">
      <Link
        href={`/chat/${chatSession.id}`}
        className={cn(
          "block rounded-lg py-2 pl-3 pr-10 transition-colors duration-fast",
          isActive
            ? "bg-accent/10 border border-accent/20"
            : "hover:bg-[var(--bg-surface)]",
        )}
      >
        <p className="mb-0.5 text-xs text-muted">
          {formatRelativeTime(chatSession.createdAt)}
        </p>
        <p
          className={cn(
            "truncate text-sm",
            isActive ? "text-accent font-medium" : "text-primary",
          )}
        >
          {chatSession.title ?? "Untitled chat"}
        </p>
      </Link>

      <button
        type="button"
        onClick={startEdit}
        aria-label="Edit chat title"
        className="absolute right-2 bottom-1.5 flex size-6 items-center justify-center rounded-md text-muted transition-colors duration-fast cursor-pointer hover:bg-[var(--bg-surface)]"
      >
        <LuPencil size={12} />
      </button>
    </div>
  );

  return (
    <div className="relative">
      <AnimatePresence initial={false} mode="popLayout">
        <PresenceFade key={isEditing ? "edit" : "view"}>
          {isEditing
            ? editingContent
            : isDeleteMode
              ? deleteContent
              : viewContent}
        </PresenceFade>
      </AnimatePresence>
    </div>
  );
}
