"use client";

import { Drawer, DrawerHeader, DrawerItems, Sidebar, SidebarItem, SidebarItemGroup, SidebarItems } from "flowbite-react";
import { ReactNode, useEffect, useState } from "react";
import { CiImageOn, CiMenuBurger, CiSearch } from "react-icons/ci";
import FileLoader from "@/client/component/file-loader";
import { FileEntry } from "@/obj/file-entry";

export default function Home({ children }: { children: ReactNode }) {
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
    <header className="sticky md:hidden bg-gray-300 flex">
      <button type="button" onClick={() => setIsOpen(true)} className="m-2">
        <span className="sr-only">Open sidebar</span>
        <CiMenuBurger></CiMenuBurger>
      </button>
      <div className="flex align-center">Mobile Header</div>
    </header>
    <Drawer open={isOpen} onClose={handleClose} className="md:hidden">
      <DrawerHeader title="Drawer" />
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
    <div className="flex flex-1">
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
      <div className="w-full items-center text-center p-1">
        {view === "summary" ? children : (
          <FileLoader entries={fileEntries} setEntries={setFileEntries} />
        )}
      </div>
    </div>
  </>);
}
