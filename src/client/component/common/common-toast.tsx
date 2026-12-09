
"use client";

import { Toast, ToastToggle } from "flowbite-react";
import { ReactNode } from "react";
import { HiCheck, HiExclamation, HiX } from "react-icons/hi";

export type ToastType = "success" | "failure" | "warning"
export function CommonToast({ isOpen, setIsOpen, type: state, message }: {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    type: ToastType,
    message: string
}): ReactNode {
    return (<>{isOpen && (
        <Toast className="outline outline-gray-300 fixed bottom-5 left-5 z-50">
            {
                state === "success" ? (
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-500 dark:bg-green-800 dark:text-green-200">
                        <HiCheck className="h-5 w-5" />
                    </div>
                ) : state === "failure" ? (
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-500 dark:bg-red-800 dark:text-red-200">
                        <HiX className="h-5 w-5" />
                    </div>
                ) : (
                    <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-500 dark:bg-orange-700 dark:text-orange-200">
                        <HiExclamation className="h-5 w-5" />
                    </div>)
            }
            <div className="ml-3 text-sm font-normal">{message}</div>
            <ToastToggle onDismiss={() => setIsOpen(false)} />
        </Toast>
    )}</>);
}
