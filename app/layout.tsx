import type { Metadata } from "next";
import "./style.css";
import "./discovery.css";
import { Shell } from "@/components/shell";
import { origin } from "@/lib/model";
export const metadata: Metadata = {
  metadataBase: new URL(origin()),
  title: {
    default: "PerkStack — Student benefits, AI & entertainment",
    template: "%s | PerkStack",
  },
  description:
    "Explore free software, AI tools, cloud credits and verified student discounts. Find what you qualify for and save your favorites.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=localStorage.theme||'light'}catch{}`,
          }}
        />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
