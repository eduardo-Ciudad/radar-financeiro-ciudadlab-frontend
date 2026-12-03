import { SkeletonHeader, SkeletonKpis, SkeletonPage, SkeletonTableCard } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <SkeletonKpis />
      <SkeletonTableCard columns="72px minmax(150px,1.2fr) minmax(0,2fr) 120px 120px 44px" pills={3} />
    </SkeletonPage>
  );
}
