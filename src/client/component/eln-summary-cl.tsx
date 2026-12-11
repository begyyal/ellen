"use client";

import { ReactNode, useState } from "react";
import TagSelector from "./tag-selector";
import { Button } from "flowbite-react";
import { RequestHelper } from "../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import { MdLabel, MdLabelOff } from "react-icons/md";
import FileGallery from "./gallery/file-gallery";
import { CommonToast } from "./common/common-toast";
import { ToastState } from "@/obj/state/toast-state";

export default function ElnSummaryCl({ initialEntries }: { initialEntries: FileEntry[] }): ReactNode {
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [tagSelectorDisabled, setTagSelectorDisabled] = useState<boolean>(false);
    const [noTags, setNoTags] = useState<boolean>(false);
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const [entries, setEntries] = useState<FileEntry[]>(initialEntries);
    const search = async () => {
        const res = await RequestHelper.get<FileEntry[]>("search", { tags: selectedTags, noTags: noTags ? "1" : "" });
        setEntries(res);
    };
    return (<>
        <div className="flex p-2 gap-x-3 w-full justify-center items-center">
            <TagSelector
                selectOnly dispOneRow
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                disable={tagSelectorDisabled}
                search={search} />
            {noTags
                ? <MdLabelOff className="cursor-pointer text-3xl" onClick={() => {
                    setNoTags(false);
                    setTagSelectorDisabled(false);
                }}></MdLabelOff>
                : <MdLabel className="cursor-pointer text-3xl text-blue-600" onClick={() => {
                    setNoTags(true);
                    setTagSelectorDisabled(true);
                }}></MdLabel>
            }
            <Button onClick={search}>Search</Button>
        </div>
        <FileGallery entries={entries} setEntries={setEntries} setToastState={setToastState} />
        <CommonToast
            isOpen={toastState.isOpen}
            setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
            type={toastState.type}
            message={toastState.message} />
    </>);
}