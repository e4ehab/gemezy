import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GuestLocationHeader({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="GemEzy home"
        >
          <Image
            src="/logos/logo.svg"
            alt=""
            width={34}
            height={34}
            priority
            className="size-8 object-contain"
          />
          <span className="font-heading text-lg font-semibold tracking-wide">
            GemEzy
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          {isAuthenticated ? (
            <Link
              href="/locations"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "min-h-10",
              )}
            >
              My locations
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "min-h-10 whitespace-nowrap px-4 text-sm",
                )}
              >
                Sign in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
