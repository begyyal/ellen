"use client";

import { Dispatch, ReactNode, SetStateAction, useEffect, useRef, useState } from "react";
import { Badge } from "flowbite-react";
import { RequestHelper } from "../../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import FileEditingDialog from "./file-editing-dialog";
import { ToastState } from "@/obj/state/toast-state";
import ImagePreview from "../image-preview";
import { resolveFileSrc } from "../../func/u";
import { ContextMenuState } from "@/obj/state/context-menu-state";
import { FileGalleryContextMenu } from "./file-gallery-context-menu";
import { s_halls } from "@/client/const/halls";

export default function FileGallery({ entries = [], setEntries, setToastState }: {
    entries?: FileEntry[],
    setEntries: (entries: FileEntry[]) => void,
    setToastState: Dispatch<SetStateAction<ToastState>>
}): ReactNode {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!ref.current?.matches(":hover") ||
                e.target instanceof HTMLElement &&
                (e.target.isContentEditable || e.target.closest("input, textarea, select"))) return;
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                e.preventDefault();
                const destState = !entries.every(e => e.selected);
                setEntries(entries.map(e => { e.selected = destState; return e; }));
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [entries]);
    const [focusedEntry, setFocusedEntry] = useState<FileEntry>();
    const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
    const [isImagePreviesOpen, setIsImagePreviewOpen] = useState(false);
    const [contextMenuState, setContextMenuState] = useState<ContextMenuState>({ isOpen: false });
    const setEntry = (entry: FileEntry) =>
        setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
    const saveEntry = () => {
        const _entry = focusedEntry!;
        if (_entry.id > 0) {
            RequestHelper.put("file/meta", JSON.stringify(_entry))
                .then(() => {
                    setEntries(entries.map(e => e.id === _entry.id ? _entry : e));
                    s_halls.tagsChangingHall.speak();
                }).catch(() => setToastState(prev => ({
                    ...prev,
                    type: "failure",
                    message: "failed to save the metadata of the file.",
                    isOpen: true
                })));
        } else setEntry(_entry);
    };
    const clickOnEntry = (event: React.MouseEvent<HTMLImageElement, MouseEvent>, e: FileEntry) => {
        if (event.ctrlKey || event.metaKey) {
            e.selected = !e.selected;
            setEntry(e);
        } else {
            setFocusedEntry(e);
            setIsImagePreviewOpen(true);
        }
    };
    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        setContextMenuState({ isOpen: true, positionX: e.clientX, positionY: e.clientY });
    };
    return (<>
        <div ref={ref} className="grid grid-cols-3 md:grid-cols-5 gap-1">{
            !entries ? <p>now loading...</p> :
                entries.map(r => (<div className="aspect-2/3" key={r.hash}>
                    <img
                        className={`h-2/3 w-full object-contain ${r.selected ? "border-solid border-3 border-blue-500" : ""}`}
                        src={resolveFileSrc(r)}
                        onClick={event => clickOnEntry(event, r)}
                        onContextMenu={handleContextMenu} ></img>
                    <div className="mt-2 grid gap-1">
                        <div
                            className="cursor-pointer text-blue-600 underline hover:text-blue-800"
                            onClick={() => {
                                setFocusedEntry(r);
                                setIsMetaEditDialogOpen(true);
                            }}>{r.name}</div>
                        {r.tags && r.tags.length > 0
                            ? <div className="flex justify-center gap-2 flex-wrap">{r.tags.map(t => (<Badge key={`fp-${t}`}>{t}</Badge>))}</div>
                            : <></>}
                    </div>
                </div>))
        }</div>
        <FileEditingDialog
            isOpen={isMetaEditDialogOpen}
            setIsOpen={setIsMetaEditDialogOpen}
            target={focusedEntry}
            setTarget={setEntry}
            onClose={saveEntry} />
        <ImagePreview
            isOpen={isImagePreviesOpen}
            setIsOpen={setIsImagePreviewOpen}
            entry={focusedEntry} />
        <FileGalleryContextMenu
            state={contextMenuState}
            setIsOpen={v => setContextMenuState(prev => ({ ...prev, isOpen: v }))}
            entries={entries}
            setEntries={setEntries} />
    </>);
}