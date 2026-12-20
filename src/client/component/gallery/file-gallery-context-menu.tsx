import { ContextMenuState } from "@/obj/state/context-menu-state";
import { Dispatch, ReactNode, SetStateAction, useEffect, useRef, useState } from "react";
import CommonDialog from "../common/common-dialog";
import { DialogState } from "@/obj/state/dialog-state";
import { FileEntry } from "@/obj/file-entry";
import { RequestHelper } from "../../func/request-helper";
import { ToastState } from "@/obj/state/toast-state";
import { ListGroup, ListGroupItem } from "flowbite-react";
import FileEditingDialog from "./file-editing-dialog";

export function FileGalleryContextMenu({ state, setIsOpen, entries, setEntries, setToastState, clickedEntry }: {
    state: ContextMenuState,
    setIsOpen: (v: boolean) => void,
    entries: FileEntry[],
    setEntries: Dispatch<SetStateAction<FileEntry[]>>,
    setToastState: Dispatch<SetStateAction<ToastState>>,
    clickedEntry: FileEntry,
}): ReactNode {
    useEffect(() => {
        const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setIsOpen(false);
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);
    const [dialogState, setDialogState] = useState<DialogState>({ isOpen: false, title: "", messages: "", confirmEnabled: true });
    const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    if (!clickedEntry) return <></>;
    const selectedEntries = entries.filter(e => e.selected);
    const noSelection = selectedEntries.length === 0;
    const isSummary = (noSelection ? clickedEntry : selectedEntries[0]).id > 0;
    const setEntry = (entry: FileEntry) => setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
    const confirmDelete = () => {
        setDialogState(prev => ({
            ...prev,
            title: "Confirmation",
            messages: [`${noSelection ? 1 : selectedEntries.length} entries have been selected.`, "is it okay to delete these entries?"],
            isOpen: true,
            confirmEnabled: true,
            cbConfirmOk: del
        }));
    };
    const del = async () => {
        const failedIds: number[] = [];
        const targetIds = noSelection ? [clickedEntry.id] : selectedEntries.map(e => e.id);
        for (const entry of noSelection ? [clickedEntry] : selectedEntries)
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
    return (<>
        <div
            ref={ref}
            style={{
                top: `${state.positionY}px`,
                left: `${state.positionX}px`,
                display: state.isOpen ? "block" : "none"
            }}
            className="fixed z-50 w-44"
        ><ListGroup>
                <ListGroupItem onClick={() => {
                    setIsOpen(false);
                    setIsMetaEditDialogOpen(true);
                }}>Edit</ListGroupItem>
                {isSummary &&
                    <ListGroupItem onClick={() => {
                        setIsOpen(false);
                        confirmDelete();
                    }}>Delete</ListGroupItem>}
            </ListGroup>
        </div>
        <CommonDialog
            isOpen={dialogState.isOpen}
            setIsOpen={v => setDialogState(prev => ({ ...prev, isOpen: v }))}
            title={dialogState.title}
            messages={dialogState.messages}
            cbConfirmOk={dialogState.cbConfirmOk} />
        <FileEditingDialog
            isOpen={isMetaEditDialogOpen}
            setIsOpen={setIsMetaEditDialogOpen}
            target={noSelection ? [clickedEntry] : selectedEntries}
            setEntry={setEntry}
            setEntries={setEntries}
            setToastState={setToastState} />
    </>);
}