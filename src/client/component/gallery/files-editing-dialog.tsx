import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import TagSelector from "../tag-selector";
import { FileEntry } from "@/obj/file-entry";
import { ReactNode, useState } from "react";
import { EditingDialogState } from "@/obj/state/editing-dialog-state";
import { FileTag } from "@/obj/file-tag";

export default function FilesEditingDialog({ isOpen, setIsOpen, target, onClose }:
    EditingDialogState<FileEntry[], { addingTags: FileTag[], removingTags: FileTag[] }>
): ReactNode {
    if (!target || target.length === 0) return (<></>);
    const [addingTags, setAddingTags] = useState<FileTag[]>([]);
    const [removingTags, setRemovingTags] = useState<FileTag[]>([]);
    const _onClose = (save: boolean) => {
        setIsOpen(false);
        if (save) onClose?.({ addingTags, removingTags });
        setAddingTags([]);
        setRemovingTags([]);
    };
    return (<Modal show={isOpen} onClose={() => _onClose(false)}>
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
    </Modal>);
}