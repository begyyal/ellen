"use client";

import { useState } from "react";
import TagSelector from "./tag-selector";
import { Badge, Button, ToggleSwitch } from "flowbite-react";
import { RequestHelper } from "../func/request-helper";
import { FileEntry } from "@/obj/file-entry";
import { SearchResult } from "@/obj/search-result";
import FileEditingDialog from "./file-editing-dialog";
import { ToastState } from "@/obj/state/toast-state";
import { CommonToast } from "./common/common-toast";

export default function ElnSummaryCl({ initialEntries }: { initialEntries: SearchResult[] }) {
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [tagSelectorDisabled, setTagSelectorDisabled] = useState<boolean>(false);
    const [noTags, setNoTags] = useState<boolean>(false);
    const [entries, setEntries] = useState<SearchResult[]>(initialEntries);
    const [editedEntry, setEditedEntry] = useState<SearchResult>();
    const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const search = async () => {
        const res = await RequestHelper.get<SearchResult[]>("search", { tags: selectedTags, noTags: noTags ? "1" : "" });
        setEntries(res);
    };
    const setEntry = (entry: FileEntry) =>
        setEntries(entries.map(e => e.id === entry.id ? entry as SearchResult : e));
    const saveEntry = () => {
        const _entry = editedEntry!;
        RequestHelper.put("file/meta", JSON.stringify(_entry))
            .then(() => setEntries(entries.map(e => e.id === _entry.id ? _entry : e)))
            .catch(() => setToastState(prev => ({
                ...prev,
                type: "failure",
                message: "failed to save the metadata of the file.",
                isOpen: true
            })));
    };
    return (<>
        <div className="flex gap-x-2 w-full justify-center items-center">
            <TagSelector
                selectOnly
                selectedTags={selectedTags}
                setSelectedTags={setSelectedTags}
                disable={tagSelectorDisabled}
                search={search} />
            <ToggleSwitch className="w-28" checked={noTags} label="No tags" onChange={v => {
                setTagSelectorDisabled(v);
                setNoTags(v);
            }} />
            <Button onClick={search}>Search</Button>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-1">{
            !entries ? <p>now loading...</p>
                : entries.length === 0 ? <></>
                    : entries.map(r => (<div className="aspect-2/3" key={r.id}>
                        <img
                            className="h-2/3 w-full object-contain"
                            src={`/api/file?${new URLSearchParams({ path: r.imagePath! }).toString()}`}></img>
                        <div className="mt-2 grid gap-1">
                            <div
                                className="cursor-pointer text-blue-600 underline hover:text-blue-800"
                                onClick={() => {
                                    setEditedEntry(r);
                                    setIsMetaEditDialogOpen(true);
                                }}
                            >{r.name}</div>
                            {r.tags && r.tags.length > 0
                                ? <div className="flex justify-center gap-2 flex-wrap">{r.tags.map(t => (<Badge key={`fp-${t}`}>{t}</Badge>))}</div>
                                : <></>}
                        </div>
                    </div>))
        }</div>
        <CommonToast
            isOpen={toastState.isOpen}
            setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
            type={toastState.type}
            message={toastState.message} />
        <FileEditingDialog
            isOpen={isMetaEditDialogOpen}
            setIsOpen={setIsMetaEditDialogOpen}
            entry={editedEntry}
            setEntry={setEntry}
            onClose={saveEntry}>
        </FileEditingDialog>
    </>);
}