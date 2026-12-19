"use client";

import { Drawer, DrawerHeader, DrawerItems, Sidebar } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import ElnUploader from "@/client/component/eln-uploader";
import { FileEntry } from "@/obj/file-entry";
import { MdMenu } from "react-icons/md";
import ElnSidebarItems from "./eln-sidebar-items";
import { t_menuType } from "@/const/types";
import ElnSummary from "./eln-summary";
import ElnTagManager from "./eln-tag-manager";

export default function Home(): ReactNode {
  const [isOpenDrawer, setIsOpenDrawer] = useState(false);
  const [view, setView] = useState<t_menuType>("summary");
  const [fileEntries, setFileEntries] = useState<FileEntry[]>([]);
  const handleClose = () => setIsOpenDrawer(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    if (mediaQuery.matches) setIsOpenDrawer(false);
    const listener = (event: MediaQueryListEvent) => event.matches && setIsOpenDrawer(false);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);
  const getFeatureNode = () => {
    if (view === "summary") return <ElnSummary />;
    if (view === "upload") return <ElnUploader entries={fileEntries} setEntries={setFileEntries} />;
    if (view === "tag") return <ElnTagManager />;
    console.error(`"${view}" is an invalid menu type.`);
    return <></>;
  };
  return (<>
    <header className="sticky top-0 h-9 md:hidden flex bg-white justify-items center-items px-2">
      <MdMenu className="h-full text-3xl text-black" onClick={() => setIsOpenDrawer(true)}></MdMenu>
    </header>
    <Drawer open={isOpenDrawer} onClose={handleClose} className="md:hidden w-48">
      <DrawerHeader />
      <DrawerItems>
        <Sidebar>
          <ElnSidebarItems setView={setView} onClick={() => setIsOpenDrawer(false)} />
        </Sidebar>
      </DrawerItems>
    </Drawer>
    <div className="flex">
      <Sidebar className="h-dvh hidden md:block sticky top-0">
        <ElnSidebarItems setView={setView} />
      </Sidebar>
      <div className="w-full items-center text-center">
        {getFeatureNode()}
      </div>
    </div>
  </>);
}
