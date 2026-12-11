import { Button, Modal, ModalBody, ModalFooter, ModalHeader, TextInput } from "flowbite-react";
import TagSelector from "../tag-selector";
import { FileEntry } from "@/obj/file-entry";
import { ReactNode } from "react";
import { EditingDialogState } from "@/obj/state/editing-dialog-state";

export default function FileEditingDialog({ isOpen, setIsOpen, target, setTarget, onClose }:
    EditingDialogState<FileEntry> & Required<{ setTarget: (e: FileEntry) => void }>
): ReactNode {
    if (!target) return (<></>);
    const _onClose = () => {
        setIsOpen(false);
        onClose?.();
    };
    return (<Modal show={isOpen} onClose={_onClose}>
        <ModalHeader className="border-gray-200" > Properties </ModalHeader>
        <ModalBody className="grid gap-y-1 text-center !overflow-visible p-4 pb-2" >
            <TextInput
                id="name" type="text"
                defaultValue={target.name}
                onChange={(event) => {
                    target!.name = event.target.value;
                    setTarget(target);
                }}
                required />
            <TagSelector
                selectedTags={target.tags ?? []}
                setSelectedTags={tags => {
                    target.tags = tags;
                    setTarget(target);
                }} />
        </ModalBody>
        <ModalFooter className="justify-end" >
            <Button onClick={_onClose}> Close </Button>
        </ModalFooter>
    </Modal>);
}