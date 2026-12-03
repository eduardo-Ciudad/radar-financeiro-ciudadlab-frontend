import { SkeletonHeader, SkeletonPage, SkeletonTableCard } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <SkeletonTableCard columns="minmax(180px,1.2fr) minmax(180px,1fr) 120px 120px 24px" rows={8} />
    </SkeletonPage>
  );
}
