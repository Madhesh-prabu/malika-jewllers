import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import { siteConfig } from "@/config/site";
import { adminConfigured, isAdmin } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const configured = adminConfigured();

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8 shadow-[0_24px_50px_-30px_rgba(61,13,25,0.5)]">
        <div className="text-center">
          <Image
            src={siteConfig.logo.src}
            width={72}
            height={72}
            alt={`${siteConfig.name} logo`}
            className="mx-auto rounded-xl border border-gold/60"
          />
          <h1 className="mt-4 font-serif text-[26px] text-maroon">Admin sign in</h1>
          <p className="mt-1 text-[13.5px] text-ink/60">{siteConfig.name}</p>
        </div>

        {configured ? (
          <AdminForm action={login} submitLabel="Sign in" className="mt-8 [&_button[type=submit]]:w-full">
            <Field name="password" label="Password">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                className={inputCls}
              />
            </Field>
          </AdminForm>
        ) : (
          <p className="mt-8 rounded-lg bg-amber-50 p-4 text-[13.5px] leading-relaxed text-amber-900">
            The admin panel is not set up yet. Add an <code className="font-semibold">ADMIN_PASSWORD</code>{" "}
            environment variable, then redeploy or restart the site.
            <span className="mt-2 block">
              <strong>On Vercel:</strong> Project → Settings → Environment Variables → add{" "}
              <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code> → Deployments → Redeploy.
            </span>
            <span className="mt-2 block">
              <strong>On your PC:</strong> put them in the <code>.env.local</code> file.
            </span>
          </p>
        )}

        <p className="mt-6 text-center">
          <Link href="/" className="text-[13px] text-ink/60 underline-offset-4 hover:text-maroon hover:underline">
            ← Back to website
          </Link>
        </p>
      </div>
    </main>
  );
}
