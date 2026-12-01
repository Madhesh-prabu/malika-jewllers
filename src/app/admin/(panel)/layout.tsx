import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/admin/actions";
import AdminNav from "@/components/admin/AdminNav";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { storageProblems } from "@/lib/backend";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const problems = storageProblems();

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="bg-maroon text-ivory lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 lg:px-5 lg:pt-6">
          <Link href="/admin" className="flex items-center gap-3 outline-none">
            <Image
              src={siteConfig.logo.src}
              width={40}
              height={40}
              alt=""
              className="rounded-lg border border-gold/60"
            />
            <span>
              <span className="block font-serif text-[17px] leading-tight">{siteConfig.shortName}</span>
              <span className="block text-[10.5px] tracking-[0.24em] text-gold uppercase">Admin</span>
            </span>
          </Link>
          <form action={logout} className="lg:hidden">
            <button type="submit" className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-[13px] text-ivory/75 hover:text-ivory">
              <LogOut aria-hidden className="h-4 w-4" /> Sign out
            </button>
          </form>
        </div>
        <div className="px-2 py-3 lg:flex-1 lg:px-3 lg:py-6">
          <AdminNav />
        </div>
        <form action={logout} className="hidden px-3 pb-6 lg:block">
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px] text-ivory/75 outline-none hover:bg-white/5 hover:text-ivory focus-visible:ring-2 focus-visible:ring-gold"
          >
            <LogOut aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} /> Sign out
          </button>
        </form>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        {problems.length > 0 && (
          <div role="alert" className="mx-auto mb-8 max-w-5xl rounded-2xl border border-red-300 bg-red-50 p-5 text-[14px] leading-relaxed text-red-900">
            <p className="font-semibold">Changes can&apos;t be saved yet — storage is not connected on Vercel.</p>
            <p className="mt-1">Missing: {problems.join(" and ")}.</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5">
              <li>Open your project on vercel.com → <strong>Storage</strong>.</li>
              <li>
                <strong>Create Database → Redis</strong> (either &ldquo;Upstash for Redis&rdquo; or &ldquo;Redis&rdquo;, free
                plan) → connect it to this project.
              </li>
              <li>
                <strong>Create Database → Blob</strong> → connect it to this project.
              </li>
              <li>
                <strong>Deployments → ⋯ → Redeploy</strong>. This message disappears when both are connected.
              </li>
            </ol>
          </div>
        )}
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
