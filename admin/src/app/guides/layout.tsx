import LayoutWrapper from "@/components/LayoutWrapper";

export const dynamic = "force-dynamic";

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <LayoutWrapper>{children}</LayoutWrapper>;
}