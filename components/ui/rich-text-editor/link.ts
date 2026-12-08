import TiptapLink from "@tiptap/extension-link";
import { Plugin, PluginKey } from "@tiptap/pm/state";

export interface LinkStorage {
  openEditor: (() => void) | null;
}

declare module "@tiptap/core" {
  interface Storage {
    link: LinkStorage;
  }
}

export const Link = TiptapLink.extend({
  addStorage() {
    return { openEditor: null } as LinkStorage;
  },
  addProseMirrorPlugins() {
    const storage = this.storage;
    return [
      ...(this.parent?.() ?? []),
      new Plugin({
        key: new PluginKey("linkEditorShortcut"),
        props: {
          handleKeyDown: (_view, event) => {
            const mod = event.metaKey || event.ctrlKey;
            if (!mod || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") {
              return false;
            }
            if (!storage.openEditor) return false;
            // Stop page-level Mod+K listeners (like a command palette) from also firing.
            event.preventDefault();
            event.stopPropagation();
            storage.openEditor();
            return true;
          },
        },
      }),
    ];
  },
}).configure({
  openOnClick: false,
  autolink: true,
  defaultProtocol: "https",
});
