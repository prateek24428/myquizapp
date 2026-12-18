"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SecondaryButton } from "@/components/ui/page-chrome";

type Props = {
  gameId: string;
  topic: string;
  onDelete: (gameId: string) => Promise<void>;
};

export default function HistoryDeleteDialog({ gameId, topic, onDelete }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const closeDialog = () => {
    if (isDeleting) return;
    setIsOpen(false);
    setErrorMessage(null);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      await onDelete(gameId);
      setIsOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete this quiz. Try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <SecondaryButton
        type="button"
        size="icon"
        aria-label={`Delete quiz about ${topic}`}
        className="size-10 shrink-0"
        onClick={() => setIsOpen(true)}
      >
        <Trash2 aria-hidden="true" />
      </SecondaryButton>
      <dialog
        ref={dialogRef}
        aria-labelledby={`delete-title-${gameId}`}
        aria-describedby={`delete-description-${gameId}`}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-2xl backdrop:bg-black/70"
      >
        <div className="space-y-5 p-6">
          <div>
            <h2 id={`delete-title-${gameId}`} className="text-xl font-semibold">
              Delete this quiz?
            </h2>
            <p
              id={`delete-description-${gameId}`}
              className="mt-2 text-sm leading-6 text-muted-foreground"
            >
              This permanently removes the quiz and its results.
            </p>
          </div>
          {errorMessage ? (
            <p className="text-sm font-medium text-destructive" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <SecondaryButton
              ref={cancelRef}
              type="button"
              onClick={closeDialog}
              disabled={isDeleting}
              className="w-full sm:w-auto"
            >
              Cancel
            </SecondaryButton>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-rose-700 px-4 text-sm font-medium text-white transition-colors hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none sm:w-auto"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
