"use client";

import { Dispatch, ReactNode, SetStateAction, useEffect, useRef, useState } from "react";
import { Badge, Dropdown, DropdownItem } from "flowbite-react";
import { RequestHelper } from "../../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import { ToastState } from "@/obj/state/toast-state";
import ImagePreview from "../image-preview";
import { compareTags, registKeyDownHandler, resolveFileSrc } from "../../func/u";
import { ContextMenuState } from "@/obj/state/context-menu-state";
import { FileGalleryContextMenu } from "./file-gallery-context-menu";
import { FaCheck, FaCheckDouble } from "react-icons/fa";
import { MdDelete, MdModeEdit } from "react-icons/md";
import FileEditingDialog from "./file-editing-dialog";
import { DialogState } from "@/obj/state/dialog-state";
import { HiDotsVertical } from "react-icons/hi";

export default function FileGallery({ children, entries = [], setEntries, setToastState, setDialogState }: {
    children: ReactNode,
    entries?: FileEntry[],
    setEntries: Dispatch<SetStateAction<FileEntry[]>>,
    setToastState: Dispatch<SetStateAction<ToastState>>,
    setDialogState: Dispatch<SetStateAction<DialogState>>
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
    const setEntry = (entry: FileEntry) => setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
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
    const getIconClass = (available: boolean) => `relative inline-flex items-center justify-center w-8 h-8 
        ${available ? 'text-blue-600' : "text-gray-400 after:content-[''] after:absolute after:w-full after:h-[2px] after:bg-current"}`;
    const selectedEntries = entries.filter(e => e.selected), isAllSelected = selectedEntries.length === entries.length;
    const confirmDelete = () => {
        setDialogState(prev => ({
            ...prev,
            title: "Confirmation",
            messages: [`${selectedEntries.length} entries have been selected.`, "is it okay to delete these entries?"],
            isOpen: true,
            confirmEnabled: true,
            cbConfirmOk: del
        }));
    };
    const del = async () => {
        if (selectedEntries.length === 0) return;
        const failedIds: number[] = [];
        const targetIds = selectedEntries.map(e => e.id);
        if (selectedEntries[0].id > 0) for (const entry of selectedEntries)
            await RequestHelper.del(`/file/${entry.id}`).catch(e => {
                console.error(e);
                failedIds.push(entry.id);
            });
        setEntries(entries.filter(e => !targetIds.includes(e.id) || failedIds.includes(e.id)));
        if (failedIds.length > 0) setToastState(prev => ({
            ...prev,
            type: "failure",
            message: `${failedIds.length} files were failed to delete.`,
            isOpen: true
        }));
    };
    const getActIcon = (act: "select" | "selectAll" | "edit" | "delete") => {
        if (act === "select")
            return <span className={getIconClass(selectionMode)}>
                <FaCheck className="cursor-pointer text-2xl" onClick={() => setSelectionMode(!selectionMode)}></FaCheck>
            </span>;
        if (act === "selectAll")
            return <span className={getIconClass(isAllSelected)}>
                <FaCheckDouble className="cursor-pointer text-2xl" onClick={() => setEntries(prev => prev.map(e => { e.selected = !isAllSelected; return e; }))}></FaCheckDouble>
            </span>;
        if (act === "edit")
            return <span className={getIconClass(selectedEntries.length > 0)}>
                <MdModeEdit className="cursor-pointer text-2xl" onClick={() => setIsMetaEditDialogOpen(true)}></MdModeEdit>
            </span>;
        if (act === "delete")
            return <span className={getIconClass(selectedEntries.length > 0)}>
                <MdDelete className="cursor-pointer text-2xl" onClick={confirmDelete}></MdDelete>
            </span>;
    };
    return (<>
        <div className="sticky top-9 md:top-0 flex w-full p-2 gap-x-4 justify-center items-center bg-white">
            {children}
            <Dropdown value={-1} className="md:hidden" renderTrigger={() =>
                (<HiDotsVertical className="cursor-pointer text-2xl text-blue-600 md:hidden"></HiDotsVertical>)}>
                <DropdownItem>{getActIcon("select")}</DropdownItem>
                <DropdownItem>{getActIcon("selectAll")}</DropdownItem>
                <DropdownItem>{getActIcon("edit")}</DropdownItem>
                <DropdownItem>{getActIcon("delete")}</DropdownItem>
            </Dropdown>
            <div className="hidden md:flex gap-x-4">
                {getActIcon("select")}{getActIcon("selectAll")}{getActIcon("edit")}{getActIcon("delete")}
            </div>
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
        <ImagePreview
            isOpen={isImagePreviesOpen}
            setIsOpen={setIsImagePreviewOpen}
            entry={focusedEntry} />
        <FileGalleryContextMenu
            state={contextMenuState}
            setIsOpen={v => setContextMenuState(prev => ({ ...prev, isOpen: v }))}
            entries={entries}
            setEntries={setEntries}
            setToastState={setToastState}
            clickedEntry={contextMenuState.clickedEntry!} />
        <FileEditingDialog
            isOpen={isMetaEditDialogOpen}
            setIsOpen={setIsMetaEditDialogOpen}
            target={selectedEntries}
            setEntry={setEntry}
            setEntries={setEntries}
            setToastState={setToastState} />
    </>);
}