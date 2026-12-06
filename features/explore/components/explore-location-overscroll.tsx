"use client";

import { useEffect } from "react";

export function ExploreLocationOverscroll() {
  useEffect(() => {
    const scrollContainer = document.getElementById("public-page-scroll-container");
    if (!scrollContainer) return;

    const previousOverscrollBehaviorY = scrollContainer.style.overscrollBehaviorY;
    scrollContainer.style.overscrollBehaviorY = "none";

    return () => {
      scrollContainer.style.overscrollBehaviorY = previousOverscrollBehaviorY;
    };
  }, []);

  return null;
}
