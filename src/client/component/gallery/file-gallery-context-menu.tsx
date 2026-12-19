import { ContextMenuState } from "@/obj/state/context-menu-state";
import { ReactNode, useEffect, useRef, useState } from "react";
import CommonDialog from "../common/common-dialog";
import { DialogState } from "@/obj/state/dialog-state";
import { FileEntry } from "@/obj/file-entry";
import { RequestHelper } from "../../func/request-helper";
import { ToastState } from "@/obj/state/toast-state";
import { CommonToast } from "../common/common-toast";
import FilesEditingDialog from "./files-editing-dialog";
import { ListGroup, ListGroupItem } from "flowbite-react";
import { UArray } from "xjs-common";
import { s_halls } from "@/client/const/halls";
import FileEditingDialog from "./file-editing-dialog";
import { FileTag } from "@/obj/file-tag";

export function FileGalleryContextMenu({ state, setIsOpen, entries, setEntries, clickedEntry }: {
    state: ContextMenuState,
    setIsOpen: (v: boolean) => void,
    entries: FileEntry[],
    setEntries: (v: FileEntry[]) => void,
    clickedEntry: FileEntry
}): ReactNode {
    useEffect(() => {
        const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setIsOpen(false);
        document.addEventListener("click", onClick);
        return () => document.removeEventListener("click", onClick);
    }, []);
    const [dialogState, setDialogState] = useState<DialogState>({ isOpen: false, title: "", messages: "", confirmEnabled: true });
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    if (!clickedEntry) return <></>;
    const selectedEntries = entries.filter(e => e.selected);
    const noSelection = selectedEntries.length === 0;
    const isSummary = (noSelection ? clickedEntry : selectedEntries[0]).id > 0;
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
    const saveEntries = async ({ addingTags, removingTags }: { addingTags: FileTag[], removingTags: FileTag[] }) => {
        if (addingTags.length === 0 && removingTags.length === 0) return;
        const failedIds: number[] = [], selectedIds = selectedEntries.map(e => e.id);
        const _removingTagKeys = removingTags.map(t => t.key);
        for (const entry of selectedEntries) {
            entry.tags ??= [];
            entry.tags.push(...addingTags);
            entry.tags = UArray.distinct(entry.tags, { k: "key" }).filter(t => !_removingTagKeys.includes(t.key));
            if (isSummary) await RequestHelper.put(`file/${entry.id}`, JSON.stringify(entry)).catch(e => {
                console.error(e);
                failedIds.push(entry.id);
            });
        }
        setEntries(entries.map(e => failedIds.includes(e.id) || !selectedIds.includes(e.id) ? e : selectedEntries.find(se => se.id === e.id)!));
        if (failedIds.length > 0) setToastState(prev => ({
            ...prev,
            type: "failure",
            message: `${failedIds.length} files were failed to update metadata.`,
            isOpen: true
        }));
        if (failedIds.length < selectedIds.length) s_halls.tagsChangingHall.speak();
        setEntries(entries.map(e => {
            if (e.selected && failedIds.includes(e.id)) return e;
            e.selected = false;
            return e;
        }));
    };
    const saveEntry = (entry: FileEntry) => {
        if (entry.id > 0) {
            RequestHelper.put("file/meta", JSON.stringify(entry))
                .then(() => {
                    setEntries(entries.map(e => e.id === entry.id ? entry : e));
                    s_halls.tagsChangingHall.speak();
                }).catch(() => setToastState(prev => ({
                    ...prev,
                    type: "failure",
                    message: "failed to save the metadata of the file.",
                    isOpen: true
                })));
        } else setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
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
        <CommonToast
            isOpen={toastState.isOpen}
            setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
            type={toastState.type}
            message={toastState.message} />
        <CommonDialog
            isOpen={dialogState.isOpen}
            setIsOpen={v => setDialogState(prev => ({ ...prev, isOpen: v }))}
            title={dialogState.title}
            messages={dialogState.messages}
            cbConfirmOk={dialogState.cbConfirmOk} />
        {noSelection
            ? <FileEditingDialog
                isOpen={isMetaEditDialogOpen}
                setIsOpen={setIsMetaEditDialogOpen}
                target={clickedEntry}
                setTarget={saveEntry} />
            : <FilesEditingDialog
                isOpen={isMetaEditDialogOpen}
                setIsOpen={setIsMetaEditDialogOpen}
                target={selectedEntries}
                onClose={saveEntries} />}
    </>);
}