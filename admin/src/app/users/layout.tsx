import LayoutWrapper from "@/components/LayoutWrapper";

export const dynamic = "force-dynamic";

export default function UsersLayout({ children }: { children: React.ReactNode }) {
  return <LayoutWrapper>{children}</LayoutWrapper>;
}