"use client";

import * as React from "react";
import { useEditorState } from "@tiptap/react";
import { LinkIcon } from "lucide-react";

import { useRichTextEditorContext } from "@/components/ui/rich-text-editor/context";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { RichTextEditorControl } from "@/components/ui/rich-text-editor/control";

export function LinkControl({ className }: { className?: string }) {
  const { editor, labels, icons, editable } = useRichTextEditorContext();
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState("");

  const state = useEditorState({
    editor,
    selector: ({ editor: snapshot }) => {
      const current = snapshot ?? editor;
      return {
        active: current?.isActive("link") ?? false,
        disabled:
          !current || current.isDestroyed || !editable ||
          !current.schema.marks.link,
      };
    },
  });

  const openEditor = React.useCallback(() => {
    if (!editor) return;
    setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
    setOpen(true);
  }, [editor]);

  React.useEffect(() => {
    const storage = editor?.storage.link;
    if (!storage) return;
    storage.openEditor = openEditor;
    return () => {
      if (storage.openEditor === openEditor) storage.openEditor = null;
    };
  }, [editor, openEditor]);

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editor) return;
    const value = url.trim();
    const href =
      value && !/^([a-z][a-z\d+.-]*:|\/|#)/i.test(value)
        ? `https://${value}`
        : value;
    const chain = editor.chain().focus().extendMarkRange("link");

    if (!href) {
      chain.unsetLink().run();
    } else if (editor.state.selection.empty && !editor.isActive("link")) {
      chain
        .insertContent({
          type: "text",
          text: href,
          marks: [{ type: "link", attrs: { href } }],
        })
        .run();
    } else {
      chain.setLink({ href }).run();
    }
    setOpen(false);
  };

  const remove = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <RichTextEditorControl
          label={labels.linkControlLabel}
          active={state?.active || open}
          disabled={state?.disabled ?? true}
          className={className}
          onClick={() => (open ? setOpen(false) : openEditor())}
        >
          {icons.linkControlIcon}
        </RichTextEditorControl>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-80 p-2"
        onCloseAutoFocus={(event: Event) => {
          event.preventDefault();
          editor?.commands.focus();
        }}
      >
        <form onSubmit={save} className="flex items-center gap-2">
          <InputGroup>
            <InputGroupAddon>
              <LinkIcon />
            </InputGroupAddon>
            <InputGroupInput
              autoFocus
              inputMode="url"
              value={url}
              aria-label={labels.linkEditorInputLabel}
              placeholder={labels.linkEditorInputPlaceholder}
              onChange={(event) => setUrl(event.target.value)}
            />
          </InputGroup>
          <Button type="submit">{labels.linkEditorSave}</Button>
        </form>
        {state?.active ? (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground"
            onClick={remove}
          >
            {icons.unlinkControlIcon}
            {labels.linkEditorRemove}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
