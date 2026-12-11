import { OverlayState } from "./overlay-state";

export interface ContextMenuState extends OverlayState {
    positionX?: number;
    positionY?: number;
}