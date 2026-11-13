"use client";

import { useRouter } from "next/navigation";
import { Search } from "pixelarticons/react";

export function SiteSearch() {
  const router = useRouter();

  const openSearch = () => {
    const input = document.querySelector<HTMLInputElement>("#library-search");
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      input.focus({ preventScroll: true });
      return;
    }
    router.push("/#catalog");
  };

  return (
    <button type="button" className="site-search" aria-label="Search games" onClick={openSearch}>
      <Search width={16} height={16} aria-hidden="true" />
      <span>Search games</span>
    </button>
  );
}
