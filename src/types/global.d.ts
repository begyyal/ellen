import { ElnContext } from "@/server/obj/eln-context";
import { Ellen } from "@/server/prcs/ellen";

declare global {
    var elnc: ElnContext;
    var ellen: Ellen
}
export { };
