export interface RichTextEditorLabels {
  boldControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  highlightControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  clearFormattingControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  blockquoteControlLabel: string;
  hrControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  colorControlLabel: string;
  textColorLabel: string;
  highlightColorLabel: string;
  removeColorLabel: string;
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorSave: string;
  linkEditorRemove: string;
  wordsLabel: string;
  charactersLabel: string;
}

export const DEFAULT_LABELS: RichTextEditorLabels = {
  boldControlLabel: "Bold",
  italicControlLabel: "Italic",
  underlineControlLabel: "Underline",
  strikeControlLabel: "Strikethrough",
  codeControlLabel: "Inline code",
  codeBlockControlLabel: "Code block",
  highlightControlLabel: "Highlight",
  subscriptControlLabel: "Subscript",
  superscriptControlLabel: "Superscript",
  clearFormattingControlLabel: "Clear formatting",
  h1ControlLabel: "Heading 1",
  h2ControlLabel: "Heading 2",
  h3ControlLabel: "Heading 3",
  h4ControlLabel: "Heading 4",
  h5ControlLabel: "Heading 5",
  h6ControlLabel: "Heading 6",
  bulletListControlLabel: "Bullet list",
  orderedListControlLabel: "Numbered list",
  blockquoteControlLabel: "Quote",
  hrControlLabel: "Divider",
  alignLeftControlLabel: "Align left",
  alignCenterControlLabel: "Align center",
  alignRightControlLabel: "Align right",
  alignJustifyControlLabel: "Justify",
  linkControlLabel: "Link",
  unlinkControlLabel: "Remove link",
  undoControlLabel: "Undo",
  redoControlLabel: "Redo",
  colorControlLabel: "Text color",
  textColorLabel: "Text color",
  highlightColorLabel: "Highlight",
  removeColorLabel: "Default",
  linkEditorInputLabel: "Link URL",
  linkEditorInputPlaceholder: "https://example.com",
  linkEditorSave: "Save",
  linkEditorRemove: "Remove link",
  wordsLabel: "words",
  charactersLabel: "characters",
};
