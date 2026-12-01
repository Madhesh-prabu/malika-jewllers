import Link from "next/link";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { saveHero, saveMenu, saveShowcase } from "@/app/admin/actions";
import AdminForm, { Field, inputCls } from "@/components/admin/AdminForm";
import PageHeading from "@/components/admin/PageHeading";
import { categories } from "@/config/catalogue";
import { getHome } from "@/lib/store";

export const metadata = { title: "Home page" };

const arts = [
  ["necklace", "Necklace"],
  ["bangles", "Bangles"],
  ["jimikki", "Jimikki / earrings"],
  ["ring", "Ring"],
  ["chain", "Chain"],
  ["pendant", "Pendant"],
  ["stud", "Studs"],
  ["anklet", "Anklet / kolusu"],
  ["mogappu", "Mogappu"],
] as const;

const menuLinks: Record<string, string> = {
  digigold: "Opens the Gold Savings Scheme page",
  collections: "Opens the Collections catalogue",
  instagram: "Opens your Instagram (set in Contact & showroom)",
  whatsapp: "Opens a WhatsApp chat (set in Contact & showroom)",
  about: "Opens the About page",
};

const sectionCls = "scroll-mt-6 rounded-2xl border border-line bg-white p-6 sm:p-8";
const checkCls = "h-4 w-4 accent-[#3d0d19]";
const savedLabel: Record<string, string> = { hero: "Welcome section", menu: "Menu cards", showcase: "Collection cards" };

export default async function HomeAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const home = await getHome();
  const { hero, menu, showcase } = home;
  // One blank row for adding a card (max 8).
  const rows = showcase.items.length < 8 ? [...showcase.items, null] : showcase.items;

  return (
    <>
      <PageHeading
        title="Home page"
        description="Change the text, menu cards and collection cards on the home page. The rate cards are managed in Daily rates."
        action={
          <Link href="/" target="_blank" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-maroon hover:underline">
            View home page <ExternalLink aria-hidden className="h-4 w-4" />
          </Link>
        }
      />

      {saved && savedLabel[saved] && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-[14px] text-green-800">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> {savedLabel[saved]} saved and live on the website.
        </p>
      )}

      <nav aria-label="Sections" className="mb-6 flex flex-wrap gap-2 text-[13.5px]">
        {[
          ["#hero", "Welcome section"],
          ["#menu", "Menu cards"],
          ["#showcase", "Collection cards"],
        ].map(([h, l]) => (
          <a key={h} href={h} className="rounded-full border border-line bg-white px-4 py-1.5 text-ink hover:border-maroon hover:text-maroon">
            {l}
          </a>
        ))}
      </nav>

      <div className="space-y-8">
        {/* Welcome / hero */}
        <section id="hero" className={sectionCls} aria-labelledby="hero-h">
          <h2 id="hero-h" className="font-serif text-[22px] text-maroon">Welcome section</h2>
          <p className="mt-1 text-[13.5px] text-ink/60">The greeting, headline and tagline under the rate cards.</p>
          <AdminForm key={home.updatedAt} action={saveHero} submitLabel="Save welcome section" className="mt-6">
            <label className="flex items-center gap-2.5 text-[14px] text-ink">
              <input type="checkbox" name="show" defaultChecked={hero.show} className={checkCls} />
              Show this section
            </label>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field name="greetingTamil" label="Greeting (Tamil)">
                <input id="greetingTamil" name="greetingTamil" defaultValue={hero.greetingTamil} className={inputCls} />
              </Field>
              <Field name="greeting" label="Greeting (English)">
                <input id="greeting" name="greeting" defaultValue={hero.greeting} className={inputCls} />
              </Field>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <Field name="headlineStart" label="Headline — first">
                <input id="headlineStart" name="headlineStart" defaultValue={hero.headlineStart} className={inputCls} />
              </Field>
              <Field name="headlineEmphasis" label="Headline — italic middle">
                <input id="headlineEmphasis" name="headlineEmphasis" defaultValue={hero.headlineEmphasis} className={`${inputCls} italic`} />
              </Field>
              <Field name="headlineEnd" label="Headline — last">
                <input id="headlineEnd" name="headlineEnd" defaultValue={hero.headlineEnd} className={inputCls} />
              </Field>
            </div>
            <Field name="tagline" label="Tagline" className="mt-5">
              <input id="tagline" name="tagline" defaultValue={hero.tagline} maxLength={140} className={inputCls} />
            </Field>
          </AdminForm>
        </section>

        {/* Menu cards */}
        <section id="menu" className={sectionCls} aria-labelledby="menu-h">
          <h2 id="menu-h" className="font-serif text-[22px] text-maroon">Menu cards</h2>
          <p className="mt-1 text-[13.5px] text-ink/60">
            Edit the wording, hide a card, or change the order (1 = top).
          </p>
          <AdminForm key={home.updatedAt} action={saveMenu} submitLabel="Save menu cards" className="mt-6">
            <ol className="space-y-4">
              {menu.map((m, i) => (
                <li key={m.key} className="rounded-xl border border-line bg-ivory/60 p-4">
                  <input type="hidden" name={`orig_${m.key}`} value={i + 1} />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[13px] text-ink/60">{menuLinks[m.key]}</p>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-[13.5px] text-ink">
                        <input type="checkbox" name={`visible_${m.key}`} defaultChecked={m.visible} className={checkCls} />
                        Show
                      </label>
                      <label className="flex items-center gap-2 text-[13.5px] text-ink">
                        Position
                        <select name={`position_${m.key}`} defaultValue={i + 1} className="rounded-md border border-line bg-white px-2 py-1">
                          {menu.map((_, n) => (
                            <option key={n} value={n + 1}>
                              {n + 1}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_1.6fr_0.8fr]">
                    <Field name={`title_${m.key}`} label="Title">
                      <input id={`title_${m.key}`} name={`title_${m.key}`} defaultValue={m.title} className={inputCls} />
                    </Field>
                    <Field name={`description_${m.key}`} label="Description">
                      <input id={`description_${m.key}`} name={`description_${m.key}`} defaultValue={m.description} className={inputCls} />
                    </Field>
                    <Field name={`cta_${m.key}`} label="Button text">
                      <input id={`cta_${m.key}`} name={`cta_${m.key}`} defaultValue={m.cta} className={inputCls} />
                    </Field>
                  </div>
                </li>
              ))}
            </ol>
          </AdminForm>
        </section>

        {/* Collection cards */}
        <section id="showcase" className={sectionCls} aria-labelledby="sc-h">
          <h2 id="sc-h" className="font-serif text-[22px] text-maroon">Collection cards</h2>
          <p className="mt-1 text-[13.5px] text-ink/60">
            The arch-shaped cards at the bottom of the home page. Each opens its category in the catalogue. Add a photo to
            replace the illustration. Up to 8 cards.
          </p>
          <AdminForm
            key={home.updatedAt}
            action={saveShowcase}
            submitLabel="Save collection cards"
            encType="multipart/form-data"
            className="mt-6"
          >
            <input type="hidden" name="rows" value={rows.length} />
            <label className="flex items-center gap-2.5 text-[14px] text-ink">
              <input type="checkbox" name="show" defaultChecked={showcase.show} className={checkCls} />
              Show this section
            </label>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field name="title" label="Section title">
                <input id="title" name="title" defaultValue={showcase.title} className={inputCls} />
              </Field>
              <Field name="subtitle" label="Subtitle">
                <input id="subtitle" name="subtitle" defaultValue={showcase.subtitle} className={inputCls} />
              </Field>
            </div>

            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {rows.map((item, i) => (
                <li
                  key={item?.id ?? "new"}
                  className={`rounded-xl border p-4 ${item ? "border-line bg-ivory/60" : "border-dashed border-gold bg-white"}`}
                >
                  <p className="mb-3 text-[13px] font-semibold text-ink">{item ? `Card ${i + 1}` : "Add a new card"}</p>
                  {item && <input type="hidden" name={`id_${i}`} value={item.id} />}
                  <div className="flex gap-4">
                    <div className="w-20 shrink-0">
                      <div className="aspect-[3/4] overflow-hidden rounded-t-full rounded-b-lg border border-gold bg-maroon">
                        {item?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full items-center justify-center px-1 text-center text-[10px] text-gold-bright/80">
                            Illustration
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid min-w-0 flex-1 gap-3">
                      <Field name={`name_${i}`} label="Name">
                        <input id={`name_${i}`} name={`name_${i}`} defaultValue={item?.name ?? ""} maxLength={30} className={inputCls} />
                      </Field>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field name={`category_${i}`} label="Opens category">
                          <select id={`category_${i}`} name={`category_${i}`} defaultValue={item?.category ?? categories[0]} className={inputCls}>
                            {categories.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </Field>
                        <Field name={`art_${i}`} label="Illustration">
                          <select id={`art_${i}`} name={`art_${i}`} defaultValue={item?.art ?? "necklace"} className={inputCls}>
                            {arts.map(([v, l]) => (
                              <option key={v} value={v}>
                                {l}
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                      <Field name={`image_${i}`} label="Photo (optional)">
                        <input
                          id={`image_${i}`}
                          name={`image_${i}`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="block w-full text-[12.5px] text-ink/70 file:mr-3 file:rounded-lg file:border-0 file:bg-maroon file:px-3 file:py-1.5 file:text-[12.5px] file:text-gold-bright"
                        />
                      </Field>
                      {item && (
                        <div className="flex flex-wrap gap-4 text-[13px] text-ink/70">
                          {item.image && (
                            <label className="flex items-center gap-2">
                              <input type="checkbox" name={`removeImage_${i}`} className={checkCls} /> Remove photo
                            </label>
                          )}
                          <label className="flex items-center gap-2 text-red-700">
                            <input type="checkbox" name={`delete_${i}`} className={checkCls} /> Remove card
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </AdminForm>
        </section>
      </div>
    </>
  );
}
