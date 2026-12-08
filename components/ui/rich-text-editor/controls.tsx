"use client";

import { createControl } from "@/components/ui/rich-text-editor/control";

const mark = (name: string) => (editor: { isActive: (n: string) => boolean }) =>
  editor.isActive(name);

const heading = (level: 1 | 2 | 3 | 4 | 5 | 6) =>
  createControl({
    label: `h${level}ControlLabel`,
    icon: `h${level}ControlIcon`,
    command: "toggleHeading",
    attributes: { level },
    isActive: (editor) => editor.isActive("heading", { level }),
  });

const align = (value: "left" | "center" | "right" | "justify") => {
  const key = value === "justify" ? "Justify" : value[0].toUpperCase() + value.slice(1);
  return createControl({
    label: `align${key as "Left" | "Center" | "Right" | "Justify"}ControlLabel`,
    icon: `align${key as "Left" | "Center" | "Right" | "Justify"}ControlIcon`,
    command: "setTextAlign",
    attributes: value,
    isActive: (editor) => editor.isActive({ textAlign: value }),
  });
};

export const BoldControl = createControl({
  label: "boldControlLabel",
  icon: "boldControlIcon",
  command: "toggleBold",
  isActive: mark("bold"),
});

export const ItalicControl = createControl({
  label: "italicControlLabel",
  icon: "italicControlIcon",
  command: "toggleItalic",
  isActive: mark("italic"),
});

export const UnderlineControl = createControl({
  label: "underlineControlLabel",
  icon: "underlineControlIcon",
  command: "toggleUnderline",
  isActive: mark("underline"),
});

export const StrikethroughControl = createControl({
  label: "strikeControlLabel",
  icon: "strikeControlIcon",
  command: "toggleStrike",
  isActive: mark("strike"),
});

export const CodeControl = createControl({
  label: "codeControlLabel",
  icon: "codeControlIcon",
  command: "toggleCode",
  isActive: mark("code"),
});

export const CodeBlockControl = createControl({
  label: "codeBlockControlLabel",
  icon: "codeBlockControlIcon",
  command: "toggleCodeBlock",
  isActive: mark("codeBlock"),
});

export const HighlightControl = createControl({
  label: "highlightControlLabel",
  icon: "highlightControlIcon",
  command: "toggleHighlight",
  isActive: mark("highlight"),
});

export const SubscriptControl = createControl({
  label: "subscriptControlLabel",
  icon: "subscriptControlIcon",
  command: "toggleSubscript",
  isActive: mark("subscript"),
});

export const SuperscriptControl = createControl({
  label: "superscriptControlLabel",
  icon: "superscriptControlIcon",
  command: "toggleSuperscript",
  isActive: mark("superscript"),
});

export const ClearFormattingControl = createControl({
  label: "clearFormattingControlLabel",
  icon: "clearFormattingControlIcon",
  command: "unsetAllMarks",
});

export const H1Control = heading(1);
export const H2Control = heading(2);
export const H3Control = heading(3);
export const H4Control = heading(4);
export const H5Control = heading(5);
export const H6Control = heading(6);

export const BulletListControl = createControl({
  label: "bulletListControlLabel",
  icon: "bulletListControlIcon",
  command: "toggleBulletList",
  isActive: mark("bulletList"),
});

export const OrderedListControl = createControl({
  label: "orderedListControlLabel",
  icon: "orderedListControlIcon",
  command: "toggleOrderedList",
  isActive: mark("orderedList"),
});

export const BlockquoteControl = createControl({
  label: "blockquoteControlLabel",
  icon: "blockquoteControlIcon",
  command: "toggleBlockquote",
  isActive: mark("blockquote"),
});

export const HrControl = createControl({
  label: "hrControlLabel",
  icon: "hrControlIcon",
  command: "setHorizontalRule",
});

export const AlignLeftControl = align("left");
export const AlignCenterControl = align("center");
export const AlignRightControl = align("right");
export const AlignJustifyControl = align("justify");

export const UnlinkControl = createControl({
  label: "unlinkControlLabel",
  icon: "unlinkControlIcon",
  command: "unsetLink",
});

export const UndoControl = createControl({
  label: "undoControlLabel",
  icon: "undoControlIcon",
  command: "undo",
  checkCan: true,
});

export const RedoControl = createControl({
  label: "redoControlLabel",
  icon: "redoControlIcon",
  command: "redo",
  checkCan: true,
});
