import {
    type WheelEvent as ReactWheelEvent,
    type TouchEvent as ReactTouchEvent,
} from "react";

export const scrollGuard = {
    "data-lenis-prevent": "",
    onWheel: (e: ReactWheelEvent) => e.stopPropagation(),
    onTouchMove: (e: ReactTouchEvent) => e.stopPropagation(),
};