import { DType, IdName } from "xjs-common";

export class C_IdName implements IdName {
    @DType.required("")
    @DType.string
    name: string = "";
    // -1 is preserved as new instance.
    @DType.required(-2)
    @DType.number
    id: number = -2;
}