/**
 * Decides what "Import courses" does with one page from the content files,
 * given the page that is already in the database (if any).
 *
 * - "insert":  the page is new.
 * - "replace": the database still holds an earlier version we shipped, so the
 *              new text and quiz replace it (and it moves to its new place).
 * - "move":    the page exists with other text (current, or edited by an admin):
 *              only its chapter and position are updated; the text is kept.
 * - "skip":    the slug belongs to a different page (renamed or made by an admin).
 */
export type SyncAction = "insert" | "replace" | "move" | "skip";

export interface BundledPage {
  id: string;
  bodyMd5: string;
  replaces: string[];
}

export interface ExistingPage {
  id: string;
  bodyMd5: string;
}

export function planPageSync(page: BundledPage, existing: ExistingPage | undefined): SyncAction {
  if (!existing) return "insert";
  if (existing.id !== page.id) return "skip";
  if (existing.bodyMd5 !== page.bodyMd5 && page.replaces.includes(existing.bodyMd5)) {
    return "replace";
  }
  return "move";
}
