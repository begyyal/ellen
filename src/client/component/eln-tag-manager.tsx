"use client";

import { badgeTheme, Button, Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow, TextInput } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import { VscAdd } from "react-icons/vsc";
import { RequestHelper } from "../func/request-helper";
import { TiDelete } from "react-icons/ti";
import { CommonToast } from "./common/common-toast";
import { ToastState } from "@/obj/state/toast-state";
import { IdName, UString } from "xjs-common";
import CommonDialog from "./common/common-dialog";
import { d_DialogState, DialogState } from "@/obj/state/dialog-state";
import { TagType } from "@/obj/tag-type";
import { s_tagThemes } from "../const/config";

type FormTagType = TagType & { formColor_name?: string, formColor_sort?: string, edited?: boolean };
export default function ElnTagManager(): ReactNode {
    const [typeOnInput, setTypeOnInput] = useState("");
    const [types, setTypes] = useState<FormTagType[]>([]);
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
    const setType = (t: TagType) => setTypes(prev => prev.map(t2 => t2.id === t.id ? t : t2));
    const setTypeName = (t: FormTagType, v: string) => {
        t.edited = true;
        t.name = v;
        if (v && types.filter(t => UString.eq(v, t.name)).length <= 1) t.formColor_name = undefined;
        else t.formColor_name = "failure";
        setType(t);
    };
    const setTypeSort = (t: FormTagType, v: number) => {
        t.edited = true;
        t.sortOrder = v;
        if (v && !Number.isNaN(v)) t.formColor_sort = undefined;
        else t.formColor_sort = "failure";
        setType(t);
    };
    const saveTypes = async () => {
        const failedIds = [];
        for (const tt of types.filter(t => t.edited))
            await RequestHelper.put(`file/tag/type/${tt.id}`, JSON.stringify(tt))
                .catch(e => {
                    console.error(e);
                    failedIds.push(tt.id);
                });
        if (failedIds.length === 0) setToastState(prev => ({
            ...prev,
            isOpen: true,
            type: "success",
            message: "it succeeded to save forms of the tag types."
        }))
        else setToastState(prev => ({
            ...prev,
            isOpen: true,
            type: "failure",
            message: `${failedIds.length} tag types failed to be saved.`
        }));
    };
    return (<>
        <div className="p-5">
            <div className="grid gap-y-3 w-80">
                <div className="text-left text-2xl">Types</div>
                <div className="flex gap-x-4 items-center">
                    <TextInput
                        className="w-48"
                        value={typeOnInput}
                        onChange={e => setTypeOnInput(e.target.value)}
                        onKeyDown={keyDownOnInput}>
                    </TextInput>
                    <VscAdd className="text-3xl cursor-pointer" onClick={addTagType} />
                    <Button onClick={saveTypes} disabled={types.some(tt => tt.formColor_name || tt.formColor_sort)}>Save</Button>
                </div>
                <Table className="w-80">
                    <TableHead>
                        <TableRow>
                            <TableHeadCell>Name</TableHeadCell>
                            <TableHeadCell>Sort</TableHeadCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>{types.sort((a, b) => a.sortOrder - b.sortOrder).map(t =>
                    (<TableRow key={t.id} className={badgeTheme.root.color[t.color]}>
                        <TableCell className="w-48 p-2">
                            <TextInput
                                value={t.name}
                                color={t.formColor_name}
                                onChange={e => setTypeName(t, e.target.value.trim())} /></TableCell>
                        <TableCell className="w-16 p-2">
                            <TextInput
                                type="number"
                                value={t.sortOrder}
                                color={t.formColor_sort}
                                onChange={e => setTypeSort(t, Number(e.target.value))} /></TableCell>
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