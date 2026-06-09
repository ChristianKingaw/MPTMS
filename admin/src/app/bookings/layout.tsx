import LayoutWrapper from "@/components/LayoutWrapper";

export const dynamic = "force-dynamic";

export default function BookingsLayout({ children }: { children: React.ReactNode }) {
  return <LayoutWrapper>{children}</LayoutWrapper>;
}