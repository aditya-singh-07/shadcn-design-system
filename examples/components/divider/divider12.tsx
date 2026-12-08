import { Divider } from "@/components/ui/divider";

const links = ["Docs", "Blog", "Changelog"];

export default function DividerVertical() {
  return (
    <nav aria-label="Resources" className="flex h-5 items-center gap-4 text-sm">
      {links.map((link, index) => (
        <div key={link} className="flex h-full items-center gap-4">
          {index > 0 && <Divider orientation="vertical" />}
          <a href="#" className="hover:text-foreground text-muted-foreground transition-colors">
            {link}
          </a>
        </div>
      ))}
    </nav>
  );
}
