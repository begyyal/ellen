import { Button, Modal, ModalBody, ModalFooter, ModalHeader, TextInput } from "flowbite-react";
import TagSelector from "./tag-selector";
import { FileEntry } from "@/obj/file-entry";
import { ReactNode } from "react";

export default function FileEditingDialog({ isOpen, setIsOpen, entry, setEntry, onClose }: {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    entry?: FileEntry,
    setEntry: (e: FileEntry) => void,
    onClose?: () => void
}): ReactNode {
    if (!entry) return (<></>);
    const _onClose = () => {
        setIsOpen(false);
        onClose?.();
    };
    return (<Modal show={isOpen} onClose={_onClose}>
        <ModalHeader className="border-gray-200" > Properties </ModalHeader>
        <ModalBody className="grid gap-y-1 text-center !overflow-visible p-4 pb-2" >
            <TextInput
                id="name" type="text"
                defaultValue={entry.name}
                onChange={(event) => {
                    entry!.name = event.target.value;
                    setEntry(entry);
                }}
                required />
            <TagSelector
                selectedTags={entry.tags ?? []}
                setSelectedTags={tags => {
                    entry.tags = tags;
                    setEntry(entry);
                }} />
        </ModalBody>
        <ModalFooter className="justify-end" >
            <Button onClick={_onClose}> Close </Button>
        </ModalFooter>
    </Modal>);
}