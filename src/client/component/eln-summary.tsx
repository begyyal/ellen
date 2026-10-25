
import ElnSummaryCl from "./eln-summary-cl";

export default async function ElnSummary() {
    const results = await ellen.searchEngine.exe({ tags: ["ellen"] })
        .catch(e => {
            elnc.error(e);
            return [];
        });
    return (<>
        <ElnSummaryCl initialEntries={results}></ElnSummaryCl>
    </>);
}