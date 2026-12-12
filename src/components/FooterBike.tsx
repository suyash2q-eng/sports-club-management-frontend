import { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web/build/player/lottie_light";

export function FooterBike() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: AnimationItem | null = null;
    let animationData: object | null = null;
    let isLoading = false;
    let isLoadingLibrary = false;
    let isLoaded = false;
    let inView = false;
    let disposed = false;

    const syncPlayback = () => {
      if (!animation) return;
      if (!inView || motionPreference.matches) {
        animation.pause();
        if (motionPreference.matches) container.dataset.animationStatus = "reduced-motion";
        return;
      }
      animation.play();
      if (isLoaded) container.dataset.animationStatus = "playing";
    };

    const mountAnimation = async () => {
      if (!animationData || animation || isLoadingLibrary || disposed || motionPreference.matches) return;
      isLoadingLibrary = true;
      try {
        const { default: lottie } = await import("lottie-web/build/player/lottie_light");
        if (disposed || motionPreference.matches) return;
        animation = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop: true,
          autoplay: false,
          animationData,
          rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
        });
        animation.addEventListener("DOMLoaded", () => {
          if (disposed) return;
          isLoaded = true;
          container.dataset.animationStatus = "ready";
          syncPlayback();
        });
        animation.addEventListener("data_failed", () => {
          if (!disposed) container.dataset.animationStatus = "error";
        });
      } catch {
        if (!disposed) container.dataset.animationStatus = "error";
      } finally {
        isLoadingLibrary = false;
      }
    };

    const startAnimation = () => {
      if (disposed || motionPreference.matches) return;
      if (animationData) {
        void mountAnimation();
        return;
      }
      if (isLoading) return;
      isLoading = true;
      container.dataset.animationStatus = "loading";
      void fetch("/animations/c4g-bike.json")
        .then((response) => {
          if (!response.ok) throw new Error(`Bicycle animation request failed: ${response.status}`);
          return response.json() as Promise<unknown>;
        })
        .then((payload) => {
          animationData = (typeof payload === "string" ? JSON.parse(payload) : payload) as object;
          isLoading = false;
          if (motionPreference.matches) {
            container.dataset.animationStatus = "reduced-motion";
            return;
          }
          void mountAnimation();
        })
        .catch(() => {
          isLoading = false;
          if (!disposed) container.dataset.animationStatus = "error";
        });
    };

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) startAnimation();
          syncPlayback();
        }, { rootMargin: "140px 0px", threshold: 0.01 })
      : null;

    const visibilityTarget = container.closest(".homepage-footer-runway") ?? container;
    if (observer) observer.observe(visibilityTarget);
    else {
      inView = true;
      startAnimation();
    }

    const handleMotionChange = () => {
      if (motionPreference.matches) {
        animation?.pause();
        container.dataset.animationStatus = "reduced-motion";
      } else if (inView) {
        startAnimation();
        syncPlayback();
      }
    };
    motionPreference.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      observer?.disconnect();
      motionPreference.removeEventListener("change", handleMotionChange);
      animation?.destroy();
    };
  }, []);

  return (
    <div className="homepage-footer-bike" data-testid="homepage-footer-bike" aria-hidden="true">
      <div ref={containerRef} className="homepage-footer-bike-animation" data-animation-status="pending" />
    </div>
  );
}
