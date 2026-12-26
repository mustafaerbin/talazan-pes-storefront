import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tema önizleme",
  robots: { index: false, follow: false },
};

export default function ThemeDemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}