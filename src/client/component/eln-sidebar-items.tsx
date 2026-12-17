import { t_menuType } from "@/const/types";
import { SidebarItem, SidebarItemGroup, SidebarItems } from "flowbite-react";
import { ReactNode } from "react";
import { CiImageOn, CiSearch, CiSettings } from "react-icons/ci";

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
            <SidebarItem icon={CiSettings} onClick={() => _onClick("settings")}>
                <span>Settings</span>
            </SidebarItem>
        </SidebarItemGroup>
    </SidebarItems>);
}