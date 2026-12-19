import { t_menuType } from "@/const/types";
import { SidebarItem, SidebarItemGroup, SidebarItems } from "flowbite-react";
import { ReactNode } from "react";
import { CiImageOn, CiSearch } from "react-icons/ci";
import { SlTag } from "react-icons/sl";

export default function ElnSidebarItems({ setView, onClick }: {
    setView: (v: t_menuType) => void
    onClick?: () => void
}): ReactNode {
    const _onClick = (vt: t_menuType) => { setView(vt); onClick?.(); }
    return (<SidebarItems className="h-full w-48">
        <SidebarItemGroup>
            <SidebarItem icon={CiSearch} onClick={() => _onClick("summary")}>
                <span>Summary</span>
            </SidebarItem>
            <SidebarItem icon={CiImageOn} onClick={() => _onClick("upload")}>
                <span>Upload</span>
            </SidebarItem>
            <SidebarItem icon={SlTag} onClick={() => _onClick("tag")}>
                <span>Tag</span>
            </SidebarItem>
        </SidebarItemGroup>
    </SidebarItems>);
}