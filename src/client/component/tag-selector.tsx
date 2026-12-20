"use client";

import { ReactNode, useEffect, useState } from "react";
import { Badge, badgeTheme, Button, Dropdown, DropdownItem, TextInput } from "flowbite-react";
import { MaybePromise, UType } from "xjs-common";
import { RxCross1 } from "react-icons/rx";
import { s_halls } from "../const/halls";
import { RequestHelper } from "../func/request-helper";
import { FileTag } from "@/obj/file-tag";
import { TagType } from "@/obj/tag-type";
import { genTagKey } from "@/func/u";
import { compareTags } from "../func/u";

export default function TagSelector({ disable, selectOnly, selectedTags, setSelectedTags, search, dispOneRow, label }: {
    disable?: boolean,
    selectOnly?: boolean,
    selectedTags: FileTag[],
    setSelectedTags: (v: FileTag[]) => void,
    search?: () => MaybePromise<void>,
    dispOneRow?: boolean,
    label?: string
}): ReactNode {
    const [tagOptions, setTagOptions] = useState<FileTag[]>([]);
    const [types, setTypes] = useState<TagType[]>([]);
    const [value, setValue] = useState("");
    const [isListOpen, setIsListOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState<number>();
    const [selectedType, setSelectedType] = useState<TagType>();
    const fetchTags = async (prefix?: string) => {
        const tags = await RequestHelper.get<FileTag[]>("file/tag", { typeId: selectedType?.id, prefix });
        setTagOptions(tags);
    };
    useEffect(() => {
        fetchTags();
        RequestHelper.get<TagType[]>("file/tag/type").then(tt => setTypes(tt));
        const { seatNum } = s_halls.tagsChangingHall.attend(() => fetchTags());
        return () => s_halls.tagsChangingHall.leave(seatNum);
    }, []);
    const selectTag = (t: FileTag) => {
        if (t.id > 0) setTagOptions(tagOptions.filter(t2 => t2.id != t.id));
        setSelectedTags([...selectedTags, t]);
        setValue("");
        setIsListOpen(false);
        setSelectedIndex(undefined);
    };
    const keyDownOnInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown")
            setSelectedIndex(UType.isNumber(selectedIndex) ? Math.min(selectedIndex + 1, tagOptions.length - 1) : 0);
        if (e.key === "ArrowUp" && UType.isNumber(selectedIndex))
            setSelectedIndex(Math.max(selectedIndex - 1, 0));
        if (e.key === "Enter") {
            if (UType.isNumber(selectedIndex)) selectTag(tagOptions.find((_, i) => i === selectedIndex)!);
            else if (!selectOnly && value) selectTag({ name: value, type: selectedType, id: -1, key: genTagKey(value, selectedType) });
            if (selectOnly && !value && search) search();
        }
    };
    const filterTags = (tt?: TagType) => { setSelectedType(tt); fetchTags(); };
    return (
        <div className={`justify-center gap-x-2 ${dispOneRow ? "flex" : "grid grid-rows-2 h-26"}`}>
            <div className="flex justify-center items-center gap-x-5">
                <Dropdown
                    value={-1}
                    label={selectedType?.name ?? "(none)"}
                    renderTrigger={() =>
                        (<Button className={selectedType && badgeTheme.root.color[selectedType.color]}>{selectedType?.name ?? "(none)"}</Button>)}>
                    {types.map(tt => (<DropdownItem
                        key={tt.id}
                        onClick={() => filterTags(tt)}
                        className={badgeTheme.root.color[tt.color]}
                    >{tt.name}</DropdownItem>))}
                    <DropdownItem key={-1} className="text-gray-400" onClick={() => filterTags()}>{'(none)'}</DropdownItem>
                </Dropdown>
                <div className="relative">
                    <div className="flex gap-x-2">
                        {label && <div className="flex items-center text-nowrap">{label}</div>}
                        <TextInput
                            value={value}
                            placeholder={selectOnly ? "Select tags..." : "Select or input tags..."}
                            className="w-40"
                            onChange={(e) => {
                                setValue(e.target.value);
                                fetchTags(e.target.value);
                                setIsListOpen(true);
                            }}
                            onFocus={() => setIsListOpen(true)}
                            onKeyDown={keyDownOnInput}
                            disabled={disable} />
                    </div>
                    {isListOpen && value && tagOptions.length > 0 && (
                        <ul className="absolute z-1000 mt-1 w-full rounded-lg
                       border border-gray-200 bg-white py-1
                       shadow-lg dark:border-gray-600
                       dark:bg-gray-700">
                            {tagOptions.map((option, i) => (
                                <li key={option.id}>
                                    <button
                                        type="button"
                                        className={`
                                        w-full px-4 py-2 text-left text-sm
                                        text-gray-900 hover:bg-gray-100
                                        dark:text-white dark:hover:bg-gray-600 
                                        ${i === selectedIndex ? "bg-gray-100" : ""}`}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => selectTag(option)}>
                                        {option.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            <div className="flex gap-2 items-center">
                {selectedTags.sort(compareTags).map(t => (<Badge
                    onClick={() => {
                        if (disable) return;
                        setSelectedTags(selectedTags.filter(t2 => t2 != t));
                        setTagOptions([...tagOptions, t]);
                    }}
                    icon={RxCross1}
                    size="sm"
                    key={`ts-${t.key}`}
                    color={t.type ? t.type.color : "info"}
                    className={disable ? "opacity-50 pointer-events-none" : ""}>
                    {t.name}</Badge>))}
            </div>
        </div>);
}