"use client";

import { badgeTheme, Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow, TextInput } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import { VscAdd } from "react-icons/vsc";
import { RequestHelper } from "../func/request-helper";
import { TiDelete } from "react-icons/ti";
import { CommonToast } from "./common/common-toast";
import { ToastState } from "@/obj/state/toast-state";
import { IdName } from "xjs-common";
import CommonDialog from "./common/common-dialog";
import { d_DialogState, DialogState } from "@/obj/state/dialog-state";
import { TagType } from "@/obj/tag-type";
import { s_tagThemes } from "../const/config";

export default function ElnTagManager(): ReactNode {
    const [typeOnInput, setTypeOnInput] = useState("");
    const [types, setTypes] = useState<TagType[]>([]);
    const [toastState, setToastState] = useState<ToastState>({ isOpen: false, message: "", type: "success" });
    const [dialogState, setDialogState] = useState<DialogState>(d_DialogState);
    useEffect(() => {
        RequestHelper.get<TagType[]>("file/tag/type")
            .then(types => setTypes(types))
            .catch(e => console.error(e));
    }, []);
    const choiceTheme = () => {
        const existingThemes = types.map(t => t.color);
        return s_tagThemes.find(t => !existingThemes.includes(t));
    };
    const addTagType = async () => {
        try {
            const color = choiceTheme();
            const newType = await RequestHelper.post<TagType>("file/tag/type", JSON.stringify({ name: typeOnInput, color }));
            setTypes([...types, newType]);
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
            setTypes(types.filter(tt2 => tt2.id != tt.id));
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
    const keyDownOnInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && typeOnInput) addTagType();
    };
    return (<>
        <div className="p-5">
            <div className="grid gap-y-3">
                <div className="text-left text-2xl">Types</div>
                <div className="flex gap-x-4 items-center">
                    <TextInput
                        className="w-48"
                        value={typeOnInput}
                        onChange={e => setTypeOnInput(e.target.value)}
                        onKeyDown={keyDownOnInput}>
                    </TextInput>
                    <VscAdd className="text-3xl cursor-pointer" onClick={addTagType} />
                </div>
                <Table className="w-64">
                    <TableHead>
                        <TableRow>
                            <TableHeadCell>Name</TableHeadCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>{types.map(t =>
                    (<TableRow key={t.id} className={badgeTheme.root.color[t.color]}>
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