export function BuildemicsLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg
        viewBox="440 300 620 600"
        width="30"
        height="30"
        aria-hidden="true"
        className={`flex-none fill-current ${light ? "text-white" : "text-spark"}`}
      >
        <path d="M464,763 L464,490 A110,110 0 1 1 555,598 L531,594 L527,616 L595,629 A115,115 0 0 1 684,737 L684,805 Z" />
        <path d="M706,809 L706,782 A115,115 0 0 1 835,675 L858,679 L862,658 L838,653 A165,165 0 0 1 706,491 A165,165 0 0 1 1036,491 L1036,873 Z" />
      </svg>
      <span
        className={`font-semibold tracking-[-0.035em] text-[22px] ${
          light ? "text-white" : "text-brand-ink"
        }`}
      >
        buildemics
      </span>
    </span>
  );
}
