import Konva from "konva";

// Runtime patch: add group-level shadow rendering for cached groups
// The shadow is drawn under the group in drawScene using the cached bitmap
(() => {
  type CachedSceneCanvas = { _canvas?: HTMLCanvasElement } | undefined;

  type CanvasCache = { scene?: CachedSceneCanvas } | undefined;

  type PatchedGroup = Konva.Group & {
    __groupShadowPatched?: boolean;
    _getCanvasCache?: () => CanvasCache;
    _drawCachedSceneCanvas?: (ctx: CanvasRenderingContext2D) => void;
    attrs: {
      shadowEnabled?: boolean;
      shadowColor?: string;
      shadowBlur?: number;
      shadowOpacity?: number;
      shadowOffset?: { x?: number; y?: number } | undefined;
    };
  };

  type DrawSceneFn = (
    can?: unknown,
    top?: Konva.Node | undefined,
    bufferCanvas?: unknown
  ) => unknown;

  function isContext(v: unknown): v is CanvasRenderingContext2D {
    return !!v && typeof (v as CanvasRenderingContext2D).save === "function";
  }

  function getContext(
    can: unknown,
    layer: Konva.Layer | null
  ): CanvasRenderingContext2D | null {
    const byParam =
      can &&
      typeof (can as { getContext?: () => unknown }).getContext === "function"
        ? (can as { getContext: () => unknown }).getContext()
        : null;
    if (isContext(byParam)) return byParam;

    const sceneCanvas =
      typeof layer?.getCanvas === "function"
        ? (layer.getCanvas() as unknown)
        : null;
    const byLayer =
      sceneCanvas &&
      typeof (sceneCanvas as { getContext?: () => unknown }).getContext ===
        "function"
        ? (sceneCanvas as { getContext: () => unknown }).getContext()
        : null;
    return isContext(byLayer) ? byLayer : null;
  }

  function getCachedSceneCanvas(g: PatchedGroup): CachedSceneCanvas {
    const cache =
      typeof g._getCanvasCache === "function" ? g._getCanvasCache() : undefined;
    return cache?.scene;
  }

  function drawFromCache(
    g: PatchedGroup,
    ctx: CanvasRenderingContext2D,
    cached: CachedSceneCanvas
  ): void {
    if (typeof g._drawCachedSceneCanvas === "function") {
      g._drawCachedSceneCanvas(ctx);
      return;
    }
    if (cached && cached._canvas) {
      ctx.drawImage(cached._canvas, 0, 0);
    }
  }

  const groupCtor = Konva.Group as unknown as {
    prototype: PatchedGroup & { drawScene: DrawSceneFn };
  };
  const proto = groupCtor.prototype;

  if (!proto || proto.__groupShadowPatched) return;

  Object.defineProperty(proto, "__groupShadowPatched", {
    value: true,
    enumerable: false,
    configurable: false,
    writable: false,
  });

  const originalDrawScene: DrawSceneFn = proto.drawScene;

  Object.defineProperty(proto, "drawScene", {
    enumerable: false,
    configurable: true,
    writable: true,
    value: function (
      this: PatchedGroup,
      can?: unknown,
      top?: Konva.Node | undefined,
      bufferCanvas?: unknown
    ) {
      try {
        const enabled = !!this.attrs?.shadowEnabled;
        if (enabled) {
          const layer =
            typeof this.getLayer === "function" ? this.getLayer() : null;
          const context = getContext(can, layer);
          const cachedSceneCanvas = getCachedSceneCanvas(this);

          if (context && cachedSceneCanvas) {
            const color = this.attrs.shadowColor ?? "rgba(0,0,0,0.5)";
            const blur = Number(this.attrs.shadowBlur ?? 10);
            const opacity = Number(this.attrs.shadowOpacity ?? 1);
            const offX = Number(this.attrs.shadowOffset?.x ?? 6);
            const offY = Number(this.attrs.shadowOffset?.y ?? 6);

            context.save();
            const m = this.getAbsoluteTransform(top).getMatrix();
            context.transform(m[0], m[1], m[2], m[3], m[4], m[5]);

            context.globalAlpha *= Number.isFinite(opacity) ? opacity : 1;
            context.shadowColor = color;
            context.shadowBlur = Number.isFinite(blur) ? blur : 0;
            context.shadowOffsetX = Number.isFinite(offX) ? offX : 0;
            context.shadowOffsetY = Number.isFinite(offY) ? offY : 0;

            drawFromCache(this, context, cachedSceneCanvas);

            context.save();
            context.shadowColor = "rgba(0,0,0,0)";
            context.shadowBlur = 0;
            context.shadowOffsetX = 0;
            context.shadowOffsetY = 0;
            context.globalCompositeOperation = "destination-out";
            drawFromCache(this, context, cachedSceneCanvas);
            context.restore();

            context.restore();
          }
        }
      } catch {
        // ignore shadow errors and fallback to original draw
      }

      return originalDrawScene.call(this, can, top, bufferCanvas);
    },
  });
})();

export {};
