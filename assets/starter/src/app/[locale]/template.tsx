import { PageTransition } from "@/components/fx/page-transition";

// Smooth page changes for the whole site. See src/components/fx/page-transition.tsx.
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
