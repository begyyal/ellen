import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "flowbite-react";
import { ReactNode } from "react";
import { MaybeArray, UType } from "xjs-common";

export default function CommonDialog({ isOpen, setIsOpen, title, messages, cbConfirmOk }: {
    isOpen: boolean,
    setIsOpen: (v: boolean) => void,
    title?: string,
    messages: MaybeArray<string>,
    cbConfirmOk?: () => void
}): ReactNode {
    return (
        <Modal show={isOpen} onClose={() => setIsOpen(false)}>
            {title
                ? (<ModalHeader className="border-gray-200">{title}</ModalHeader>)
                : (<></>)}
            <ModalBody className="text-center">
                {UType.takeAsArray(messages).join("\n")}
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