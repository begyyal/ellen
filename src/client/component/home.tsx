"use client";

import { Drawer, DrawerHeader, DrawerItems, Sidebar, SidebarItem, SidebarItemGroup, SidebarItems } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import { CiImageOn, CiMenuBurger, CiSearch } from "react-icons/ci";
import ElnUploader from "@/client/component/eln-uploader";
import { FileEntry } from "@/obj/file-entry";
import { MdMenu } from "react-icons/md";

export default function Home({ children }: { children: ReactNode }): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<"organize" | "summary">("summary");
  const [fileEntries, setFileEntries] = useState<FileEntry[]>([]);
  const handleClose = () => setIsOpen(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    if (mediaQuery.matches) setIsOpen(false);
    const listener = (event: MediaQueryListEvent) => event.matches && setIsOpen(false);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);
  return (<>
    <header className="sticky top-0 h-9 md:hidden flex bg-white justify-items center-items px-2">
      <MdMenu className="h-full text-3xl text-black" onClick={() => setIsOpen(true)}></MdMenu>
    </header>
    <Drawer open={isOpen} onClose={handleClose} className="md:hidden w-48">
      <DrawerHeader />
      <DrawerItems>
        <Sidebar>
          <SidebarItems className="h-full w-48">
            <SidebarItemGroup>
              <SidebarItem icon={CiSearch} onClick={() => { setView("summary"); setIsOpen(false); }}>
                <span>Summary</span>
              </SidebarItem>
              <SidebarItem icon={CiImageOn} onClick={() => { setView("organize"); setIsOpen(false); }}>
                <span>Upload</span>
              </SidebarItem>
            </SidebarItemGroup>
          </SidebarItems>
        </Sidebar>
      </DrawerItems>
    </Drawer>
    <div className="flex flex-1 top-5 md:top-0">
      <Sidebar className="h-dvh hidden md:block sticky top-0">
        <SidebarItems className="h-full w-48">
          <SidebarItemGroup>
            <SidebarItem icon={CiSearch} onClick={() => setView("summary")}>
              <span>Summary</span>
            </SidebarItem>
            <SidebarItem icon={CiImageOn} onClick={() => setView("organize")}>
              <span>Upload</span>
            </SidebarItem>
          </SidebarItemGroup>
        </SidebarItems>
      </Sidebar>
      <div className="w-full items-center text-center">
        {view === "summary" ? children : (
          <ElnUploader entries={fileEntries} setEntries={setFileEntries} />
        )}
      </div>
    </div>
  </>);
}
