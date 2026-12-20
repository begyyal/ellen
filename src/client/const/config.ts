import { badgeTheme } from "flowbite-react";
import { UArray, UType } from "xjs-common";

export const s_tagThemes = UArray.distinct([
    "failure",
    "success",
    "warning",
    "indigo",
    "blue",
    "dark",
    "green",
    "yellow",
    ...Object.entries(badgeTheme.root.color)
        .filter(e => e[0] != "info" && UType.isString(e[1])).map(e => e[0])]);
