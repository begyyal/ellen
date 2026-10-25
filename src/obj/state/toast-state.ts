import { ToastType } from "@/client/component/common/common-toast";

export interface ToastState {
    isOpen: boolean;
    message: string;
    type: ToastType;
}