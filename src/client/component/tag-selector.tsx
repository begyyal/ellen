"use client";

import { ReactNode, useEffect, useState } from "react";
import { Badge, TextInput } from "flowbite-react";
import { MaybePromise, UType } from "xjs-common";
import { RxCross1 } from "react-icons/rx";
import { s_halls } from "../const/halls";
import { RequestHelper } from "../func/request-helper";

export default function TagSelector({ disable, selectOnly, selectedTags, setSelectedTags, search, dispOneRow, label }: {
    disable?: boolean,
    selectOnly?: boolean,
    selectedTags: string[],
    setSelectedTags: (v: string[]) => void,
    search?: () => MaybePromise<void>,
    dispOneRow?: boolean,
    label?: string
}): ReactNode {
    const [tagOptions, setTagOptions] = useState<string[]>([]);
    const [value, setValue] = useState("");
    const [isListOpen, setIsListOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState<number>();
    const filtered = tagOptions.filter((option) =>
        option.toLowerCase().includes(value.toLowerCase()));
    useEffect(() => {
        const fetchTags = () => RequestHelper.get<string[]>("search/tags").then(r => setTagOptions(r));
        fetchTags();
        const { seatNum } = s_halls.tagsChangingHall.attend(() => fetchTags());
        return () => s_halls.tagsChangingHall.leave(seatNum);
    }, []);
    const selectTag = (t: string) => {
        setTagOptions(tagOptions.filter(t2 => t2 != t));
        setSelectedTags([...selectedTags, t]);
        setValue("");
        setIsListOpen(false);
        setSelectedIndex(undefined);
    };
    const keyDownOnInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown")
            setSelectedIndex(UType.isNumber(selectedIndex) ? Math.min(selectedIndex + 1, filtered.length - 1) : 0);
        if (e.key === "ArrowUp" && UType.isNumber(selectedIndex))
            setSelectedIndex(Math.max(selectedIndex - 1, 0));
        if (e.key === "Enter") {
            if (UType.isNumber(selectedIndex)) selectTag(filtered.find((_, i) => i === selectedIndex)!);
            else if (!selectOnly && value) selectTag(value);
            if (selectOnly && !value && search) search();
        }
    };
    return (
        <div className={`justify-center gap-x-2 ${dispOneRow ? "flex" : "grid grid-rows-2 h-26"}`}>
            <div className="flex justify-center items-center">
                <div className="relative">
                    <div className="flex gap-x-2">
                        {label && <div className="flex items-center text-nowrap">{label}</div>}
                        <TextInput
                            value={value}
                            placeholder={selectOnly ? "Select tags..." : "Select or input tags..."}
                            className="w-40"
                            onChange={(e) => {
                                setValue(e.target.value);
                                setIsListOpen(true);
                            }}
                            onFocus={() => setIsListOpen(true)}
                            onKeyDown={keyDownOnInput}
                            disabled={disable} />
                    </div>
                    {isListOpen && value && filtered.length > 0 && (
                        <ul className="absolute z-1000 mt-1 w-full rounded-lg
                       border border-gray-200 bg-white py-1
                       shadow-lg dark:border-gray-600
                       dark:bg-gray-700">
                            {filtered.map((option, i) => (
                                <li key={option}>
                                    <button
                                        type="button"
                                        className={`
                                        w-full px-4 py-2 text-left text-sm
                                        text-gray-900 hover:bg-gray-100
                                        dark:text-white dark:hover:bg-gray-600 
                                        ${i === selectedIndex ? "bg-gray-100" : ""}`}
                                        onMouseDown={(e) => e.preventDefault()}
                                        onClick={() => selectTag(option)}>
                                        {option}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            <div className="flex gap-2 items-center">
                {selectedTags.map(t => (<Badge onClick={() => {
                    if (!disable) {
                        setSelectedTags(selectedTags.filter(t2 => t2 != t));
                        setTagOptions([...tagOptions, t]);
                    }
                }} icon={RxCross1} size="sm" key={`ts-${t}`} className={disable ? "opacity-50 pointer-events-none" : ""}>{t}</Badge>))}
            </div>
        </div>);
}