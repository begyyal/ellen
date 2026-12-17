import { Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow, TextInput } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import { VscAdd } from "react-icons/vsc";
import { RequestHelper } from "../func/request-helper";
import { TiDelete } from "react-icons/ti";
import { CommonToast } from "./common/common-toast";
import { ToastState } from "@/obj/state/toast-state";
import { IdName } from "xjs-common";
import CommonDialog from "./common/common-dialog";
import { d_DialogState, DialogState } from "@/obj/state/dialog-state";

export default function ElnSettings(): ReactNode {
    const [typeOnInput, setTypeOnInput] = useState("");
    const [tagTypes, setTagTypes] = useState<IdName[]>([]);
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const [dialogState, setDialogState] = useState<DialogState>(d_DialogState);
    useEffect(() => {
        RequestHelper.get<IdName[]>("file/tag/type")
            .then(types => setTagTypes(types))
            .catch(e => console.error(e));
    }, []);
    const addTagType = async () => {
        try {
            const newType = await RequestHelper.post<IdName>("file/tag/type", JSON.stringify({ name: typeOnInput }));
            setTagTypes([...tagTypes, newType]);
            setTypeOnInput("");
        } catch (e) {
            console.error(e);
            setToastState(prev => ({
                ...prev,
                type: "failure",
                message: "failed to add a tag type.",
                isOpen: true
            }));
        }
    };
    const deleteTagType = async (tt: IdName) => {
        try {
            await RequestHelper.del(`file/tag/type/${tt.id}`);
            setTagTypes(tagTypes.filter(tt2 => tt2.id != tt.id));
        } catch (e) {
            console.error(e);
            setToastState(prev => ({
                ...prev,
                type: "failure",
                message: "failed to delete a tag type.",
                isOpen: true
            }));
        }
    };
    const confirmDeleteTagType = (tt: IdName) => {
        setDialogState(prev => ({
            ...prev,
            title: "Confirmation",
            messages: [`the tag type "${tt.name}" will be deleted, is it okay?`],
            isOpen: true,
            confirmEnabled: true,
            cbConfirmOk: () => deleteTagType(tt)
        }));
    };
    return (<>
        <div className="p-5">
            <div className="grid gap-y-3">
                <div className="text-left text-2xl">Tag types</div>
                <div className="flex gap-x-4 items-center">
                    <TextInput
                        className="w-48"
                        value={typeOnInput}
                        onChange={e => setTypeOnInput(e.target.value)}>
                    </TextInput>
                    <VscAdd className="text-3xl cursor-pointer" onClick={addTagType} />
                </div>
                <Table className="w-64">
                    <TableHead>
                        <TableRow>
                            <TableHeadCell>Name</TableHeadCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>{tagTypes.map(t =>
                    (<TableRow key={t.id}>
                        <TableCell className="w-48">{t.name}</TableCell>
                        <TableCell className="w-16">
                            <TiDelete
                                className="cursor-pointer text-2xl"
                                onClick={() => confirmDeleteTagType(t)} />
                        </TableCell>
                    </TableRow>))}
                    </TableBody>
                </Table>
            </div>
        </div>
        <CommonToast
            isOpen={toastState.isOpen}
            setIsOpen={v => setToastState(prev => ({ ...prev, isOpen: v }))}
            type={toastState.type}
            message={toastState.message} />
        <CommonDialog
            isOpen={dialogState.isOpen}
            setIsOpen={v => setDialogState(prev => ({ ...prev, isOpen: v }))}
            title={dialogState.title}
            messages={dialogState.messages}
            cbConfirmOk={dialogState.confirmEnabled ? dialogState.cbConfirmOk : undefined} />
    </>);
}