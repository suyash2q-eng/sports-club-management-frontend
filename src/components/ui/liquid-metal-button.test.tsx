import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LiquidMetalButton } from "./liquid-metal-button";

const shaderTestState = vi.hoisted(() => ({
  instances: [] as Array<{
    setSpeed: ReturnType<typeof vi.fn>;
    dispose: ReturnType<typeof vi.fn>;
    initialSpeed: number;
  }>,
}));

vi.mock("@paper-design/shaders", () => ({
  liquidMetalFragmentShader: "test-shader",
  ShaderMount: class {
    setSpeed = vi.fn();
    dispose = vi.fn();

    constructor(
      _element: HTMLElement,
      _shader: string,
      _uniforms: Record<string, unknown>,
      _context: WebGLContextAttributes | undefined,
      speed: number,
    ) {
      shaderTestState.instances.push({
        setSpeed: this.setSpeed,
        dispose: this.dispose,
        initialSpeed: speed,
      });
    }
  },
}));

function setReducedMotion(initialMatches: boolean) {
  let matches = initialMatches;
  let motionChange: ((event: MediaQueryListEvent) => void) | undefined;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      motionChange = listener;
    },
    removeEventListener: vi.fn(),
  }));

  return {
    change(nextMatches: boolean) {
      matches = nextMatches;
      motionChange?.({ matches: nextMatches } as MediaQueryListEvent);
    },
  };
}

describe("LiquidMetalButton", () => {
  beforeEach(() => {
    shaderTestState.instances.length = 0;
    setReducedMotion(false);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("exposes its action and pressed state and calls its action handler", () => {
    const onClick = vi.fn();
    render(
      <LiquidMetalButton
        label="Pause motion"
        ariaLabel="Pause background motion"
        ariaPressed
        onClick={onClick}
      />,
    );

    const button = screen.getByRole("button", { name: "Pause background motion" });
    expect(button.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders a disabled state without invoking the action", () => {
    const onClick = vi.fn();
    render(
      <LiquidMetalButton
        label="Reduced motion"
        ariaLabel="Background motion disabled by system preference"
        disabled
        onClick={onClick}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Background motion disabled by system preference",
    });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("speeds up on hover and returns to its resting speed on pointer leave", () => {
    render(<LiquidMetalButton label="Pause motion" />);
    const button = screen.getByRole("button", { name: "Pause motion" });
    const shader = shaderTestState.instances[0];

    fireEvent.pointerEnter(button);
    expect(shader.setSpeed).toHaveBeenLastCalledWith(1);
    fireEvent.pointerLeave(button);
    expect(shader.setSpeed).toHaveBeenLastCalledWith(0.6);
  });

  it("stops shader animation when reduced motion is enabled while mounted", () => {
    const motion = setReducedMotion(false);
    render(<LiquidMetalButton label="Pause motion" />);
    const shader = shaderTestState.instances[0];

    motion.change(true);
    expect(shader.setSpeed).toHaveBeenLastCalledWith(0);
    motion.change(false);
    expect(shader.setSpeed).toHaveBeenLastCalledWith(0.6);
  });

  it("starts still and disposes the shader when reduced motion is preferred", () => {
    setReducedMotion(true);
    const { unmount } = render(<LiquidMetalButton label="Pause motion" />);

    expect(shaderTestState.instances).toHaveLength(1);
    expect(shaderTestState.instances[0].initialSpeed).toBe(0);
    unmount();
    expect(shaderTestState.instances[0].dispose).toHaveBeenCalledOnce();
  });
});
