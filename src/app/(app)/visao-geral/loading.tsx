import { SkeletonHeader, SkeletonPage } from "@/components/skeleton";
import { VisaoGeralConteudoSkeleton } from "@/components/visao-geral/conteudo-skeleton";

export default function Loading() {
  return (
    <SkeletonPage>
      <SkeletonHeader withAction withSubtitle />
      <VisaoGeralConteudoSkeleton />
    </SkeletonPage>
  );
}
