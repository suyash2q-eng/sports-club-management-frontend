import { liquidMetalFragmentShader, ShaderMount } from "@paper-design/shaders";
import { Sparkles } from "lucide-react";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import "@/styles/liquid-metal-button.css";

interface LiquidMetalButtonProps {
  label?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  viewMode?: "text" | "icon";
}

interface Ripple {
  x: number;
  y: number;
  id: number;
}

export function LiquidMetalButton({
  label = "Get Started",
  ariaLabel,
  ariaPressed,
  className,
  disabled = false,
  onClick,
  type = "button",
  viewMode = "text",
}: LiquidMetalButtonProps) {
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const shaderRef = useRef<HTMLDivElement>(null);
  const shaderMount = useRef<ShaderMount | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rippleId = useRef(0);
  const timeouts = useRef<Set<number>>(new Set());
  const isHoveredRef = useRef(false);
  const motionPreference = useRef<MediaQueryList | null>(null);

  const dimensions = useMemo(
    () =>
      viewMode === "icon"
        ? { width: 46, height: 46, innerWidth: 42, innerHeight: 42 }
        : { width: 142, height: 46, innerWidth: 138, innerHeight: 42 },
    [viewMode],
  );

  useEffect(() => {
    const shaderElement = shaderRef.current;
    if (!shaderElement) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timeoutIds = timeouts.current;
    let mountedShader: ShaderMount | null = null;
    motionPreference.current = reducedMotion;

    try {
      mountedShader = new ShaderMount(
        shaderElement,
        liquidMetalFragmentShader,
        {
          u_colorBack: [0.03, 0.055, 0.04, 1],
          u_colorTint: [0.35, 0.85, 0.5, 1],
          u_image: undefined,
          u_repetition: 4,
          u_softness: 0.5,
          u_shiftRed: 0.3,
          u_shiftBlue: 0.3,
          u_distortion: 0,
          u_contour: 0,
          u_angle: 45,
          u_shape: 1,
          u_isImage: false,
        },
        undefined,
        reducedMotion.matches ? 0 : 0.6,
      );
      shaderMount.current = mountedShader;
    } catch {
      shaderElement.classList.add("is-fallback");
    }

    const updateMotion = (event: MediaQueryListEvent) => {
      const speed = event.matches ? 0 : isHoveredRef.current ? 1 : 0.6;
      mountedShader?.setSpeed(speed);
    };
    reducedMotion.addEventListener("change", updateMotion);

    return () => {
      reducedMotion.removeEventListener("change", updateMotion);
      mountedShader?.dispose();
      shaderMount.current = null;
      motionPreference.current = null;
      timeoutIds.forEach((timeout) => window.clearTimeout(timeout));
      timeoutIds.clear();
    };
  }, []);

  function schedule(callback: () => void, delay: number) {
    const timeout = window.setTimeout(() => {
      timeouts.current.delete(timeout);
      callback();
    }, delay);
    timeouts.current.add(timeout);
  }

  function setShaderSpeed(speed: number) {
    shaderMount.current?.setSpeed(motionPreference.current?.matches ? 0 : speed);
  }

  function handlePointerEnter() {
    isHoveredRef.current = true;
    setShaderSpeed(1);
  }

  function handlePointerLeave() {
    isHoveredRef.current = false;
    setIsPressed(false);
    setShaderSpeed(0.6);
  }

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    setShaderSpeed(2.4);
    schedule(() => setShaderSpeed(isHoveredRef.current ? 1 : 0.6), 300);

    if (event.detail > 0 && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const ripple = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        id: rippleId.current++,
      };

      setRipples((current) => [...current, ripple]);
      schedule(
        () => setRipples((current) => current.filter(({ id }) => id !== ripple.id)),
        600,
      );
    }

    onClick?.();
  }

  return (
    <div className={cn("lmb-shell", className, disabled && "is-disabled")}>
      <div className="lmb-stage" style={{ width: dimensions.width, height: dimensions.height }}>
        <div className="lmb-layer lmb-label-layer" aria-hidden="true">
          {viewMode === "icon" ? (
            <Sparkles className="lmb-icon" size={16} />
          ) : (
            <span className="lmb-label">{label}</span>
          )}
        </div>

        <div className="lmb-layer lmb-surface-layer" aria-hidden="true">
          <div
            className={`lmb-surface${isPressed ? " is-pressed" : ""}`}
            style={{ width: dimensions.innerWidth, height: dimensions.innerHeight }}
          />
        </div>

        <div className="lmb-layer lmb-shader-layer" aria-hidden="true">
          <div
            ref={shaderRef}
            className="lmb-shader"
            style={{ width: dimensions.width, height: dimensions.height }}
          />
        </div>

        <button
          ref={buttonRef}
          type={type}
          className={`lmb-button${isPressed ? " is-pressed" : ""}`}
          style={{ width: dimensions.width, height: dimensions.height }}
          aria-label={ariaLabel ?? label}
          aria-pressed={ariaPressed}
          disabled={disabled}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onPointerDown={() => setIsPressed(true)}
          onPointerUp={() => setIsPressed(false)}
          onPointerCancel={() => setIsPressed(false)}
          onClick={handleClick}
        >
          {ripples.map(({ id, x, y }) => (
            <span
              key={id}
              className="lmb-ripple"
              style={{ left: x, top: y }}
              aria-hidden="true"
            />
          ))}
        </button>
      </div>
    </div>
  );
}
