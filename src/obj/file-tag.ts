import { TagType } from "@/const/tag-type";
import { IdName } from "xjs-common";

export interface FileTag extends IdName {
    type?: TagType;
}