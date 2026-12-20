import { TagType } from "@/obj/tag-type";

export function genTagKey(name: string, type?: TagType): string {
    return name + (type?.id ? `:${type.id}` : "");
}