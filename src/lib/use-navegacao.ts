"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type NavigationOptions = {
  replace?: boolean;
};

export function useNavegacao() {
  const router = useRouter();
  const [pendente, startTransition] = useTransition();

  function navegar(href: string, { replace = false }: NavigationOptions = {}) {
    startTransition(() => {
      if (replace) {
        router.replace(href, { scroll: false });
      } else {
        router.push(href, { scroll: false });
      }
    });
  }

  return { pendente, navegar };
}
