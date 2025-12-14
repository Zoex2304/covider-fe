"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:shadow-xl group-[.toaster]:border-l-4",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          success: "group-[.toaster]:bg-green-100 group-[.toaster]:border-green-200 group-[.toaster]:text-green-700 dark:group-[.toaster]:bg-green-950 dark:group-[.toaster]:border-green-800 dark:group-[.toaster]:text-green-400",
          error: "group-[.toaster]:bg-red-100 group-[.toaster]:border-red-200 group-[.toaster]:text-red-700 dark:group-[.toaster]:bg-red-950 dark:group-[.toaster]:border-red-800 dark:group-[.toaster]:text-red-400",
          info: "group-[.toaster]:bg-blue-100 group-[.toaster]:border-blue-200 group-[.toaster]:text-blue-700 dark:group-[.toaster]:bg-blue-950 dark:group-[.toaster]:border-blue-800 dark:group-[.toaster]:text-blue-400",
          warning: "group-[.toaster]:bg-orange-100 group-[.toaster]:border-orange-200 group-[.toaster]:text-orange-700 dark:group-[.toaster]:bg-orange-950 dark:group-[.toaster]:border-orange-800 dark:group-[.toaster]:text-orange-400",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
