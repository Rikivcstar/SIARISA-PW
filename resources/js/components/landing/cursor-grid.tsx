import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

type CursorGridProps = HTMLAttributes<HTMLElement> & {
    children: ReactNode;
    as?: "section" | "div";
    cellSize?: number;
};

type LitCell = { column: number; row: number; intensity: number };

/** Pointer-reactive grid cells with a short fade trail. */
export default function CursorGrid({
    children,
    as = "section",
    className = "",
    cellSize = 56,
    style,
    ...props
}: CursorGridProps) {
    const rootRef = useRef<HTMLElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const root = rootRef.current;
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!root || !canvas || !context) return;

        const cells = new Map<string, LitCell>();
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let frame = 0;
        let lastFrame = 0;
        let width = 0;
        let height = 0;
        let pixelRatio = 1;
        let previousPoint: { x: number; y: number } | null = null;

        const resize = () => {
            const bounds = root.getBoundingClientRect();
            width = bounds.width;
            height = bounds.height;
            pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            paint();
        };

        const paint = () => {
            context.clearRect(0, 0, width, height);
            for (const cell of cells.values()) {
                const inset = 1;
                const x = cell.column * cellSize + inset;
                const y = cell.row * cellSize + inset;
                const size = cellSize - inset * 2;
                const intensity = Math.min(cell.intensity, 1);

                context.fillStyle = `rgba(255, 255, 255, ${0.025 + intensity * 0.1})`;
                context.fillRect(x, y, size, size);
                context.strokeStyle = `rgba(255, 255, 255, ${0.12 + intensity * 0.58})`;
                context.lineWidth = 1;
                context.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
            }
        };

        const scheduleFade = () => {
            if (reducedMotion || frame) return;
            lastFrame = performance.now();
            frame = window.requestAnimationFrame(fade);
        };

        const fade = (time: number) => {
            const delta = Math.min(time - lastFrame, 64);
            lastFrame = time;
            const fadeFactor = Math.pow(0.12, delta / 850);
            let hasLitCells = false;

            for (const [key, cell] of cells) {
                cell.intensity *= fadeFactor;
                if (cell.intensity < 0.015) cells.delete(key);
                else hasLitCells = true;
            }

            paint();
            if (hasLitCells) frame = window.requestAnimationFrame(fade);
            else frame = 0;
        };

        const lightAt = (x: number, y: number, strength: number) => {
            const column = Math.floor(x / cellSize);
            const row = Math.floor(y / cellSize);
            const radius = 2;

            for (let rowOffset = -radius; rowOffset <= radius; rowOffset += 1) {
                for (let columnOffset = -radius; columnOffset <= radius; columnOffset += 1) {
                    const distanceSquared = columnOffset ** 2 + rowOffset ** 2;
                    if (distanceSquared > radius ** 2) continue;

                    const cellColumn = column + columnOffset;
                    const cellRow = row + rowOffset;
                    const key = `${cellColumn}:${cellRow}`;
                    const intensity = strength * Math.exp(-distanceSquared * 0.42);
                    const current = cells.get(key);
                    cells.set(key, {
                        column: cellColumn,
                        row: cellRow,
                        intensity: Math.max(current?.intensity ?? 0, intensity),
                    });
                }
            }
        };

        const handleMove = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            const bounds = root.getBoundingClientRect();
            const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };

            if (previousPoint) {
                const distance = Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y);
                const steps = Math.max(1, Math.ceil(distance / (cellSize * 0.35)));
                for (let step = 1; step <= steps; step += 1) {
                    const progress = step / steps;
                    lightAt(
                        previousPoint.x + (point.x - previousPoint.x) * progress,
                        previousPoint.y + (point.y - previousPoint.y) * progress,
                        1,
                    );
                }
            } else {
                lightAt(point.x, point.y, 1);
            }

            previousPoint = point;
            if (reducedMotion) paint();
            else scheduleFade();
        };

        const handleDown = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            const bounds = root.getBoundingClientRect();
            lightAt(event.clientX - bounds.left, event.clientY - bounds.top, 1.6);
            if (reducedMotion) paint();
            else scheduleFade();
        };

        const handleLeave = () => {
            previousPoint = null;
            if (reducedMotion) {
                cells.clear();
                paint();
            }
        };

        const observer = new ResizeObserver(resize);
        observer.observe(root);
        root.addEventListener("pointermove", handleMove);
        root.addEventListener("pointerdown", handleDown);
        root.addEventListener("pointerleave", handleLeave);
        resize();

        return () => {
            observer.disconnect();
            root.removeEventListener("pointermove", handleMove);
            root.removeEventListener("pointerdown", handleDown);
            root.removeEventListener("pointerleave", handleLeave);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, [cellSize]);

    const Root = as;

    return (
        <Root
            {...props}
            ref={rootRef as never}
            className={`cursor-grid-section relative isolate overflow-hidden ${className}`}
            style={{
                ...style,
                "--cursor-grid-size": `${cellSize}px`,
            } as CSSProperties}
        >
            <div aria-hidden="true" className="cursor-grid-base absolute inset-0 z-0" />
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 size-full" />
            <div className="relative z-10">{children}</div>
        </Root>
    );
}
