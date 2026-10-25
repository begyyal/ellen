"use client";

import { FileEntry } from "@/obj/file-entry";
import { Badge, Button } from "flowbite-react";
import { ChangeEvent, useState } from "react";
import { Array2, MaybeArray, UArray } from "xjs-common";
import CommonDialog from "./common/common-dialog";
import { CommonToast, ToastType } from "./common/common-toast";
import { RequestHelper } from "../func/request-helper";
import { sha256 } from "../func/u";
import FileEditingDialog from "./file-editing-dialog";
import { ToastState } from "@/obj/state/toast-state";

export default function FileLoader({ entries, setEntries }: {
  entries: FileEntry[],
  setEntries: (entries: FileEntry[]) => void
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [isMetaEditDialogOpen, setIsMetaEditDialogOpen] = useState(false);
  const [dialogState, setDialogState] = useState<{
    isOpen: boolean,
    title: string,
    messages: MaybeArray<string>,
    confirmEnabled: boolean,
    cbConfirmOk?: () => void
  }>({ isOpen: false, title: "", messages: "", confirmEnabled: false });
  const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const entries: FileEntry[] = await Promise.all(Array.from(e.currentTarget.files ?? [])
      .map(async f => ({ file: f, id: -1, hash: sha256(await f.arrayBuffer()), type: f.type, selected: false, name: f.name })));
    const nonImages = UArray.takeOut(entries, e => !e.type.startsWith("image"));
    if (nonImages.length > 0)
      setToastState(prev => ({
        ...prev,
        type: "warning",
        message: `${nonImages.length} files were skipped because those aren't image.`,
        isOpen: true
      }));
    const dups = UArray.takeOut(entries, (e, i) => entries.findIndex(v => v.hash === e.hash) != i);
    const res = await RequestHelper.post<string[]>("file/check/duplicate", JSON.stringify(entries.map(e => e.hash)));
    dups.push(...UArray.takeOut(entries, e => res.includes(e.hash)));
    if (dups.length > 0)
      setToastState(prev => ({
        ...prev,
        type: "warning",
        message: `${dups.length} files were skipped due to duplications.`,
        isOpen: true
      }));
    setEntries(entries);
  };
  const keyDownOnEntries = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a") {
      e.preventDefault();
      const destState = !entries.every(e => e.selected);
      setEntries(entries.map(e => { e.selected = destState; return e; }));
    }
  };
  const [editedEntry, setEditedEntry] = useState<FileEntry>();
  const setEntry = (entry: FileEntry) =>
    setEntries(entries.map(e => e.hash === entry.hash ? entry : e));
  const clickOnUpload = async () => {
    const _entries = entries.filter(e => e.selected);
    setDialogState(prev => ({
      ...prev,
      title: "Confirmation",
      messages: [`${_entries.length} entries have been selected.`, "is it okay to upload these entries?"],
      isOpen: true,
      confirmEnabled: true,
      cbConfirmOk: () => upload(_entries)
    }));
  };
  const upload = async (_entries: FileEntry[]) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      for (const e of _entries) formData.append(`file-${e.hash}`, e.file!);
      formData.append("metadata", JSON.stringify(Array2.record(_entries, {
        kgen: e => e.hash, vgen: e => ({ id: e.id, hash: e.hash, type: e.type, name: e.name, tags: e.tags } as FileEntry)
      })));
      const { skipped } = await RequestHelper.post<{ skipped: string[] }>("file/upload", formData);
      const uploaded = _entries.map(e => e.hash).filter(id => !skipped.includes(id));
      if (skipped.length === 0) {
        setToastState(prev => ({
          ...prev,
          type: "success",
          message: `${_entries.length} files were uploaded successfully.`,
          isOpen: true
        }));
      } else if (uploaded.length === 0) {
        setToastState(prev => ({
          ...prev,
          type: "failure",
          message: `something went wrong, so all files were skipped for the uploading.`,
          isOpen: true
        }));
      } else {
        setToastState(prev => ({
          ...prev,
          type: "warning",
          message: `${uploaded.length} files were uploaded, but ${skipped.length} files were skipped.`,
          isOpen: true
        }));
      }
      setEntries(entries.filter(e => !uploaded.includes(e.hash)));
    } catch (e) {
      console.error(e);
      setToastState(prev => ({
        ...prev,
        type: "failure",
        message: "it failed to upload the files, please try again later.",
        isOpen: true
      }));
    } finally {
      setIsUploading(false);
    }
  };
  return (
    <div className="mt-2 space-y-4">
      <div className="flex justify-center gap-x-2">
        <div className="hidden md:block">
          <label
            htmlFor="directory-picker"
            className="inline-block cursor-pointer rounded-lg px-4 py-2 border-solid border border-pink-500 text-pink-500"
          >
            Choose a folder
          </label>
          <input
            id="directory-picker"
            type="file"
            accept="image/*"
            webkitdirectory=""
            multiple
            onChange={onFileChange}
            className="sr-only"
          />
        </div>
        <div className="md:hidden">
          <label
            htmlFor="media-picker"
            className="inline-block cursor-pointer rounded-lg px-4 py-2 border-solid border border-pink-500 text-pink-500"
          >
            Choose media
          </label>
          <input
            id="media-picker"
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={onFileChange}
            className="sr-only"
          />
        </div>
        <Button onClick={clickOnUpload} disabled={isUploading || entries.filter(e => e.selected).length === 0}>{isUploading ? "Processing..." : "Upload"}</Button>
      </div>
      <div
        tabIndex={0}
        className="grid grid-cols-3 gap-1 md:grid-cols-5"
        onKeyDown={keyDownOnEntries}>{
          entries.map(e => (<div className="aspect-2/3" key={e.hash}>
            <img
              className={`h-2/3 w-full object-contain ${e.selected ? "border-solid border-3 border-blue-500" : ""}`}
              src={URL.createObjectURL(e.file!)}
              onClick={() => {
                e.selected = !e.selected;
                setEntry(e);
              }} />
            <div className="mt-2 grid gap-1">
              <div
                className="cursor-pointer text-blue-600 underline hover:text-blue-800"
                onClick={() => {
                  setEditedEntry(e);
                  setIsMetaEditDialogOpen(true);
                }}
              >{e.name}</div>
              {e.tags && e.tags.length > 0
                ? <div className="flex justify-center gap-2 flex-wrap">{e.tags.map(t => (<Badge key={`fp-${t}`}>{t}</Badge>))}</div>
                : <></>}
            </div>
          </div>))
        }
      </div>
      <CommonDialog
        isOpen={dialogState.isOpen}
        setIsOpen={v => setDialogState(prev => ({ ...prev, isOpen: v }))}
        title={dialogState.title}
        messages={dialogState.messages}
        cbConfirmOk={dialogState.confirmEnabled ? dialogState.cbConfirmOk : undefined} />
      <CommonToast
        isOpen={toastState.isOpen}
        setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
        type={toastState.type}
        message={toastState.message} />
      <FileEditingDialog
        isOpen={isMetaEditDialogOpen}
        setIsOpen={setIsMetaEditDialogOpen}
        entry={editedEntry}
        setEntry={setEntry}>
      </FileEditingDialog>
    </div>
  );
}