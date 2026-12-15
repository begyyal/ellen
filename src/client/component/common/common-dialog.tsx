import { DialogState } from "@/obj/state/dialog-state";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import { ReactNode } from "react";
import { UType } from "xjs-common";

export default function CommonDialog({ children, isOpen, setIsOpen, title, messages, cbConfirmOk }:
    DialogState & { setIsOpen: (v: boolean) => void }): ReactNode {
    return (
        <Modal show={isOpen} onClose={() => setIsOpen(false)}>
            {title
                ? (<ModalHeader className="border-gray-200">{title}</ModalHeader>)
                : (<></>)}
            <ModalBody className="text-center !overflow-visible">
                {children ? children : UType.takeAsArray(messages).join("\n")}
            </ModalBody>
            <ModalFooter className="justify-end">
                <Button onClick={() => setIsOpen(false)}>Close</Button>
                {cbConfirmOk
                    ? (<Button onClick={() => {
                        setIsOpen(false);
                        cbConfirmOk();
                    }}>OK</Button>)
                    : (<></>)}
            </ModalFooter>
        </Modal>);
}