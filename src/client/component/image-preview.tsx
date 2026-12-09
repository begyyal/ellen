import { FileEntry } from "@/obj/file-entry";
import { ReactNode } from "react";
import { resolveFileSrc } from "../func/u";

export default function ImagePreview({ isOpen, setIsOpen, entry }: {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    entry?: FileEntry
}): ReactNode {
    if (!entry) return <></>;
    return (<div
        className="fixed top-0 left-0 w-screen h-screen bg-black/20 justify-items-center"
        style={{ display: isOpen ? "block" : "none" }}
        onClick={() => setIsOpen(false)}>
        <img
            className="h-full w-full object-contain"
            src={resolveFileSrc(entry)}
        ></img>
    </div>);
}



