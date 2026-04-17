"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users2, Briefcase, UserSearch, CheckSquare, Users, LogOut, Menu } from "lucide-react"
import { cn } from "@/lib/utils"
import { logoutAction } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

interface AppNavProps {
  isMaster: boolean
  userName: string
  overdueCount: number
}

interface AppNavLinksProps {
  navItems: NavItem[]
  pathname: string
  overdueCount: number
}

function AppNavLinks({ navItems, pathname, overdueCount }: AppNavLinksProps) {
  return (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href)
        const showOverdueBadge = item.href === "/dashboard" && overdueCount > 0
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-white/15 text-white border-l-2 border-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {showOverdueBadge && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
                {overdueCount > 99 ? "99+" : overdueCount}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export function AppNav({ isMaster, userName, overdueCount }: AppNavProps) {
  const pathname = usePathname()

  const navItems: NavItem[] = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: "/clientes",
      label: "Clientes",
      icon: <Users2 className="h-4 w-4" />,
    },
    {
      href: "/vagas",
      label: "Vagas",
      icon: <Briefcase className="h-4 w-4" />,
    },
    {
      href: "/candidatos",
      label: "Candidatos",
      icon: <UserSearch className="h-4 w-4" />,
    },
    {
      href: "/tarefas",
      label: "Tarefas",
      icon: <CheckSquare className="h-4 w-4" />,
    },
    ...(isMaster
      ? [
          {
            href: "/equipe",
            label: "Equipe",
            icon: <Users className="h-4 w-4" />,
          },
        ]
      : []),
  ]

  // Inicial do usuário para o avatar
  const initials = userName.charAt(0).toUpperCase()

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-56 flex-shrink-0 flex-col bg-[#1B2165] min-h-screen p-4">
        {/* Logo */}
        <div className="mb-6 px-3 pb-6 border-b border-white/10">
          <Image
            src="/logo-goseven.png"
            alt="GoSeven"
            width={120}
            height={40}
            style={{ filter: "brightness(0) invert(1)" }}
            priority
          />
        </div>

        <AppNavLinks navItems={navItems} pathname={pathname} overdueCount={overdueCount} />

        {/* Footer da sidebar */}
        <div className="mt-auto border-t border-white/10 pt-4">
          <div className="flex items-center gap-2.5 px-3 mb-3">
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{userName}</p>
              <p className="text-[10px] text-white/60">
                {isMaster ? "Master" : "Colaborador"}
              </p>
            </div>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </form>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="md:hidden flex items-center justify-between border-b border-[#E2E4EF] bg-[#1B2165] px-4 py-3">
        <Image
          src="/logo-goseven.png"
          alt="GoSeven"
          width={100}
          height={34}
          style={{ filter: "brightness(0) invert(1)" }}
          priority
        />
        <Sheet>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="text-white hover:bg-white/10 hover:text-white" />}
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="w-64 border-r border-white/10 bg-[#1B2165] p-4 text-white"
          >
            <SheetHeader className="mb-6 p-0 pb-4 border-b border-white/10">
              <SheetTitle className="sr-only">GoSeven</SheetTitle>
              <Image
                src="/logo-goseven.png"
                alt="GoSeven"
                width={110}
                height={36}
                style={{ filter: "brightness(0) invert(1)" }}
              />
            </SheetHeader>
            <AppNavLinks navItems={navItems} pathname={pathname} overdueCount={overdueCount} />
            <div className="mt-auto border-t border-white/10 pt-4">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </button>
              </form>
            </div>
          </SheetContent>
        </Sheet>
      </header>
    </>
  )
}
