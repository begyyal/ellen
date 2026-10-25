import { ElnContext } from "@/server/obj/eln-context";
import { Ellen } from "@/server/prcs/ellen";

(async () => {
    globalThis.elnc = await ElnContext.newi();
    globalThis.ellen = await Ellen.newi();
    elnc.info("ellen started!!");
})();
