import { _ } from "@/site/text/staff";
// Skeleton for every back-office page: same top bar and white list as the real ones.
export default function Loading() {
  return (
    <div role="status" aria-label={_("Chargement")}>
      <div className="bg-raised border-b px-4 md:px-6 h-[var(--top-h)] flex items-center justify-between"><div className="adm-skel h-6 w-40" /><div className="adm-skel h-10 w-36" /></div>
      <div className="px-4 md:px-6 pt-4 max-w-[1240px]">
        <div className="adm-skel h-10 w-64 max-w-full mb-4" />
        <div className="card divide-y">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-2.5"><div className="adm-skel w-[68px] h-[51px]" /><div className="grid gap-2 flex-1"><div className="adm-skel h-4 w-1/3" /><div className="adm-skel h-3 w-1/2" /></div></div>
          ))}
        </div>
      </div>
    </div>
  );
}
