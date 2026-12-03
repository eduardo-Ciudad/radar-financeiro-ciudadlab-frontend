import { SkeletonHeader, SkeletonKpis, SkeletonPage, SkeletonTableCard } from "@/components/skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <SkeletonKpis />
      <SkeletonTableCard columns="minmax(0,2.2fr) 100px 100px 84px 150px 120px 20px" rows={8} />
    </SkeletonPage>
  );
}
