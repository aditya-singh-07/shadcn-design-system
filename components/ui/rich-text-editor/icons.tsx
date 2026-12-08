import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BaselineIcon,
  BoldIcon,
  CodeIcon,
  CodeXmlIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  Heading5Icon,
  Heading6Icon,
  HighlighterIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Redo2Icon,
  RemoveFormattingIcon,
  StrikethroughIcon,
  SubscriptIcon,
  SuperscriptIcon,
  UnderlineIcon,
  Undo2Icon,
  UnlinkIcon,
} from "lucide-react";

export interface RichTextEditorIcons {
  boldControlIcon: React.ReactNode;
  italicControlIcon: React.ReactNode;
  underlineControlIcon: React.ReactNode;
  strikeControlIcon: React.ReactNode;
  codeControlIcon: React.ReactNode;
  codeBlockControlIcon: React.ReactNode;
  highlightControlIcon: React.ReactNode;
  subscriptControlIcon: React.ReactNode;
  superscriptControlIcon: React.ReactNode;
  clearFormattingControlIcon: React.ReactNode;
  h1ControlIcon: React.ReactNode;
  h2ControlIcon: React.ReactNode;
  h3ControlIcon: React.ReactNode;
  h4ControlIcon: React.ReactNode;
  h5ControlIcon: React.ReactNode;
  h6ControlIcon: React.ReactNode;
  bulletListControlIcon: React.ReactNode;
  orderedListControlIcon: React.ReactNode;
  blockquoteControlIcon: React.ReactNode;
  hrControlIcon: React.ReactNode;
  alignLeftControlIcon: React.ReactNode;
  alignCenterControlIcon: React.ReactNode;
  alignRightControlIcon: React.ReactNode;
  alignJustifyControlIcon: React.ReactNode;
  linkControlIcon: React.ReactNode;
  unlinkControlIcon: React.ReactNode;
  undoControlIcon: React.ReactNode;
  redoControlIcon: React.ReactNode;
  colorControlIcon: React.ReactNode;
}

export const DEFAULT_ICONS: RichTextEditorIcons = {
  boldControlIcon: <BoldIcon />,
  italicControlIcon: <ItalicIcon />,
  underlineControlIcon: <UnderlineIcon />,
  strikeControlIcon: <StrikethroughIcon />,
  codeControlIcon: <CodeIcon />,
  codeBlockControlIcon: <CodeXmlIcon />,
  highlightControlIcon: <HighlighterIcon />,
  subscriptControlIcon: <SubscriptIcon />,
  superscriptControlIcon: <SuperscriptIcon />,
  clearFormattingControlIcon: <RemoveFormattingIcon />,
  h1ControlIcon: <Heading1Icon />,
  h2ControlIcon: <Heading2Icon />,
  h3ControlIcon: <Heading3Icon />,
  h4ControlIcon: <Heading4Icon />,
  h5ControlIcon: <Heading5Icon />,
  h6ControlIcon: <Heading6Icon />,
  bulletListControlIcon: <ListIcon />,
  orderedListControlIcon: <ListOrderedIcon />,
  blockquoteControlIcon: <QuoteIcon />,
  hrControlIcon: <MinusIcon />,
  alignLeftControlIcon: <AlignLeftIcon />,
  alignCenterControlIcon: <AlignCenterIcon />,
  alignRightControlIcon: <AlignRightIcon />,
  alignJustifyControlIcon: <AlignJustifyIcon />,
  linkControlIcon: <LinkIcon />,
  unlinkControlIcon: <UnlinkIcon />,
  undoControlIcon: <Undo2Icon />,
  redoControlIcon: <Redo2Icon />,
  colorControlIcon: <BaselineIcon />,
};
