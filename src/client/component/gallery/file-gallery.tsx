"use client";

import { Dispatch, ReactNode, SetStateAction, useEffect, useRef, useState } from "react";
import { Badge } from "flowbite-react";
import { RequestHelper } from "../../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import FileEditingDialog from "./file-editing-dialog";
import { ToastState } from "@/obj/state/toast-state";
import ImagePreview from "../image-preview";
import { compareTags, registKeyDownHandler, resolveFileSrc } from "../../func/u";
import { ContextMenuState } from "@/obj/state/context-menu-state";
import { FileGalleryContextMenu } from "./file-gallery-context-menu";
import { s_halls } from "@/client/const/halls";
import { FaCheck } from "react-icons/fa";

export default function FileGallery({ children, entries = [], setEntries, setToastState }: {
    children: ReactNode,
    entries?: FileEntry[],
    setEntries: (entries: FileEntry[]) => void,
    setToastState: Dispatch<SetStateAction<ToastState>>
}): ReactNode {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        return registKeyDownHandler((e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
                e.preventDefault();
                const destState = !entries.every(e => e.selected);
                setEntries(entries.map(e => { e.selected = destState; return e; }));
            }
        }, ref.current!);
    }, [entries]);
    const [focusedEntry, setFocusedEntry] = useState<FileEntry>();
    const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
    const [isImagePreviesOpen, setIsImagePreviewOpen] = useState(false);
    const [selectionMode, setSelectionMode] = useState(false);
    const [contextMenuState, setContextMenuState] = useState<ContextMenuState & { clickedEntry?: FileEntry }>({ isOpen: false });
    const setEntry = (entry: FileEntry) =>
        setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
    const saveEntry = () => {
        const _entry = focusedEntry!;
        if (_entry.id > 0) {
            RequestHelper.put(`file/${_entry.id}`, JSON.stringify(_entry))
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
        if (selectionMode || event.ctrlKey || event.metaKey) {
            e.selected = !e.selected;
            setEntry(e);
        } else {
            setFocusedEntry(e);
            setIsImagePreviewOpen(true);
        }
    };
    const handleContextMenu = (e: React.MouseEvent, entry: FileEntry) => {
        e.preventDefault();
        setContextMenuState({ isOpen: true, positionX: e.clientX, positionY: e.clientY, clickedEntry: entry });
    };
    return (<>
        <div className="sticky top-9 md:top-0 flex w-full p-2 gap-x-6 justify-center items-center bg-white">
            {children}
            <span
                className={`relative inline-flex items-center justify-center w-8 h-8 ${selectionMode
                    ? 'text-blue-600'
                    : "text-gray-400 after:content-[''] after:absolute after:w-full after:h-[2px] after:bg-current"
                    }`}>
                <FaCheck
                    className="cursor-pointer text-2xl"
                    onClick={() => setSelectionMode(!selectionMode)}></FaCheck>
            </span>
        </div>
        <div ref={ref} className="p-1 grid grid-cols-3 md:grid-cols-5 gap-1">{
            !entries ? <p>now loading...</p> :
                entries.map(r => (<div className="aspect-2/3" key={r.hash}>
                    <img
                        className={`h-2/3 w-full object-contain ${r.selected ? "border-solid border-3 border-blue-500" : ""}`}
                        src={resolveFileSrc(r)}
                        onClick={event => clickOnEntry(event, r)}
                        onContextMenu={event => handleContextMenu(event, r)} ></img>
                    <div className="mt-2 grid gap-1">
                        <div
                            className="cursor-pointer text-blue-600 underline hover:text-blue-800 truncate"
                            onClick={() => {
                                setFocusedEntry(r);
                                setIsMetaEditDialogOpen(true);
                            }}>{r.name}</div>
                        {r.tags && r.tags.length > 0
                            ? <div className="flex justify-center gap-2 flex-wrap">{r.tags.sort(compareTags).map(t =>
                                (<Badge key={`fp-${t.key}`} color={t.type ? t.type.color : "info"}>{t.name}</Badge>))}</div>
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
            setEntries={setEntries}
            clickedEntry={contextMenuState.clickedEntry!} />
    </>);
}