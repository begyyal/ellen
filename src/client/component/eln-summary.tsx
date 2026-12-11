
import { ReactNode } from "react";
import ElnSummaryCl from "./eln-summary-cl";
import { FileEntry } from "@/obj/file-entry";

export default async function ElnSummary(): Promise<ReactNode> {
    let results: FileEntry[] = [];
    try {
        results = ellen.recordStorage.selectFileEntries({ tags: ["ellen"] });
    } catch (e) { elnc.error(e); }
    return (<>
        <ElnSummaryCl initialEntries={results}></ElnSummaryCl>
    </>);
}