"use client";

import { ReactNode, useEffect, useState } from "react";
import TagSelector from "./tag-selector";
import { Button } from "flowbite-react";
import { RequestHelper } from "../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import { MdLabel, MdLabelOff } from "react-icons/md";
import FileGallery from "./gallery/file-gallery";
import { CommonToast } from "./common/common-toast";
import { ToastState } from "@/obj/state/toast-state";
import { LuSlidersHorizontal } from "react-icons/lu";
import CommonDialog from "./common/common-dialog";
import { FileTag } from "@/obj/file-tag";
import { d_DialogState, DialogState } from "@/obj/state/dialog-state";

export default function ElnSummary(): ReactNode {
    const [selectedTags, setSelectedTags] = useState<FileTag[]>([]);
    const [tagSelectorDisabled, setTagSelectorDisabled] = useState<boolean>(false);
    const [noTags, setNoTags] = useState<boolean>(false);
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const [dialogState, setDialogState] = useState<DialogState>(d_DialogState);
    const [entries, setEntries] = useState<FileEntry[]>([]);
    const [isNarrow, setIsNarrow] = useState<boolean>(false);
    const [isOpenConditionDialog, setIsOpenConditionDialog] = useState<boolean>(false);
    const search = async (tagIds?: number[]) => {
        const res = await RequestHelper.get<FileEntry[]>("search", { tags: tagIds ?? selectedTags.map(t => t.id), noTags: noTags ? "1" : "" });
        setEntries(res);
    };
    useEffect(() => {
        search([419]); // todo
        const mediaQuery = window.matchMedia("(min-width: 768px)");
        if (!mediaQuery.matches) setIsNarrow(true);
        const listener = (event: MediaQueryListEvent) => event.matches && setIsNarrow(false);
        mediaQuery.addEventListener("change", listener);
        return () => mediaQuery.removeEventListener("change", listener);
    }, []);
    return (<>
        <FileGallery
            entries={entries}
            setEntries={setEntries}
            setToastState={setToastState}
            setDialogState={setDialogState}>
            <div className="flex gap-x-3 justify-center items-center">
                {isNarrow
                    ? <LuSlidersHorizontal
                        className="text-3xl text-blue-600"
                        onClick={() => setIsOpenConditionDialog(true)} />
                    : <TagSelector
                        selectOnly dispOneRow
                        selectedTags={selectedTags}
                        setSelectedTags={setSelectedTags}
                        disable={tagSelectorDisabled}
                        search={search} />
                }
                {noTags
                    ? <MdLabelOff className="cursor-pointer text-3xl text-gray-400" onClick={() => {
                        setNoTags(false);
                        setTagSelectorDisabled(false);
                    }} />
                    : <MdLabel className="cursor-pointer text-3xl text-blue-600" onClick={() => {
                        setNoTags(true);
                        setTagSelectorDisabled(true);
                    }} />
                }
                <Button onClick={() => search()}>Search</Button>
            </div>
        </FileGallery>
        <CommonToast
            isOpen={toastState.isOpen}
            setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
            type={toastState.type}
            message={toastState.message} />
        <CommonDialog
            title="Select tags"
            isOpen={isOpenConditionDialog}
            setIsOpen={setIsOpenConditionDialog}>
            <TagSelector
                selectOnly
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                disable={tagSelectorDisabled}
                search={search} />
        </CommonDialog>
        <CommonDialog
            isOpen={dialogState.isOpen}
            setIsOpen={v => setDialogState(prev => ({ ...prev, isOpen: v }))}
            title={dialogState.title}
            messages={dialogState.messages}
            cbConfirmOk={dialogState.confirmEnabled ? dialogState.cbConfirmOk : undefined} />
    </>);
}