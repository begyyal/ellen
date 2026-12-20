import { Button, Modal, ModalBody, ModalFooter, ModalHeader, TextInput } from "flowbite-react";
import TagSelector from "../tag-selector";
import { ReactNode, useState } from "react";
import { FileEditingDialogState } from "@/obj/state/editing-dialog-state";
import { FileTag } from "@/obj/file-tag";
import { UArray } from "xjs-common";
import { RequestHelper } from "@/client/func/request-helper";
import { s_halls } from "@/client/const/halls";

export default function FileEditingDialog({ isOpen, setIsOpen, target, setEntry, setEntries, setToastState, onClose }:
    FileEditingDialogState): ReactNode {
    if (!target || target.length === 0) return (<></>);
    const isSingle = target.length === 1, isSummary = target[0].id > 0;
    const [addingTags, setAddingTags] = useState<FileTag[]>([]);
    const [removingTags, setRemovingTags] = useState<FileTag[]>([]);
    const saveEntries = async () => {
        if (addingTags.length === 0 && removingTags.length === 0) return;
        const failedIds: number[] = [], hashes = target.map(e => e.hash);
        const _removingTagKeys = removingTags.map(t => t.key);
        for (const entry of target) {
            entry.tags ??= [];
            entry.tags.push(...addingTags);
            entry.tags = UArray.distinct(entry.tags, { k: "key" }).filter(t => !_removingTagKeys.includes(t.key));
            if (isSummary) await RequestHelper.put(`file/${entry.id}`, JSON.stringify(entry)).catch(e => {
                console.error(e);
                failedIds.push(entry.id);
            });
        }
        setEntries(prev => prev.map(e => failedIds.includes(e.id) || !hashes.includes(e.hash) ? e : target.find(se => se.hash === e.hash)!));
        if (failedIds.length > 0) setToastState(prev => ({
            ...prev,
            type: "failure",
            message: `${failedIds.length} files were failed to update metadata.`,
            isOpen: true
        }));
        if (failedIds.length < hashes.length) s_halls.tagsChangingHall.speak();
        setEntries(prev => prev.map(e => {
            if (e.selected && failedIds.includes(e.id)) return e;
            e.selected = false;
            return e;
        }));
    };
    const saveEntry = () => {
        const _entry = target[0]!;
        if (_entry.id > 0) {
            RequestHelper.put(`file/${_entry.id}`, JSON.stringify(_entry))
                .then(() => {
                    setEntries(prev => prev.map(e => e.id === _entry.id ? _entry : e));
                    s_halls.tagsChangingHall.speak();
                }).catch(() => setToastState(prev => ({
                    ...prev,
                    type: "failure",
                    message: "failed to save the metadata of the file.",
                    isOpen: true
                })));
        } else setEntry(_entry);
    };
    const _onClose = (save: boolean = false) => {
        setIsOpen(false);
        if (save) isSingle ? saveEntry() : saveEntries();
        onClose?.();
        if (!isSingle) {
            setAddingTags([]);
            setRemovingTags([]);
        }
    };
    return (<>{isSingle ?
        <Modal show={isOpen} onClose={() => _onClose(true)}>
            <ModalHeader className="border-gray-200" > Properties </ModalHeader>
            <ModalBody className="grid gap-y-1 text-center !overflow-visible p-4 pb-2" >
                <TextInput
                    id="name" type="text"
                    defaultValue={target[0].name}
                    onChange={(event) => {
                        target[0]!.name = event.target.value;
                        setEntry(target[0]);
                    }}
                    required />
                <TagSelector
                    selectedTags={target[0].tags ?? []}
                    setSelectedTags={tags => {
                        target[0].tags = tags;
                        setEntry(target[0]);
                    }} />
            </ModalBody>
            <ModalFooter className="justify-end" >
                <Button onClick={() => _onClose(true)}> Close </Button>
            </ModalFooter>
        </Modal>
        : <Modal show={isOpen} onClose={() => _onClose(false)}>
            <ModalHeader className="border-gray-200" > Properties </ModalHeader>
            <ModalBody className="grid gap-y-1 text-center !overflow-visible p-4 pb-2" >
                <TagSelector
                    selectedTags={addingTags}
                    setSelectedTags={setAddingTags}
                    label="Adding Tags" />
                <TagSelector
                    selectOnly
                    selectedTags={removingTags}
                    setSelectedTags={setRemovingTags}
                    label="Removing Tags" />
            </ModalBody>
            <ModalFooter className="justify-end" >
                <Button onClick={() => _onClose(false)}> Close </Button>
                <Button onClick={() => _onClose(true)}> Apply </Button>
            </ModalFooter>
        </Modal>}</>);
}