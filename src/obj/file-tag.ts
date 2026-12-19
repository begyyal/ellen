import { DType, IdName } from "xjs-common";
import { C_IdName } from "./id-name";

export interface FileTag extends IdName {
    type?: IdName;
}
export class C_FileTag extends C_IdName implements FileTag {
    @DType.object(C_IdName)
    type?: IdName | undefined;
}