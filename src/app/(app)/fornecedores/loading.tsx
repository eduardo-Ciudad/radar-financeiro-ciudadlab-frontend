import { SkeletonHeader, SkeletonKpis, SkeletonPage, SkeletonTableCard } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <SkeletonKpis />
      <SkeletonTableCard columns="minmax(0,1.6fr) minmax(0,1.3fr) 130px 140px 20px" rows={8} />
    </SkeletonPage>
  );
}
