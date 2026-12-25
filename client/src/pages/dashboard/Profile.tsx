import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import PagePreview from "../../components/PagePreview";
import { Avatar, Button, Field, IconButton } from "../../components/ui";
import { useAuth, useUser } from "../../context/auth";
import { useContent } from "../../hooks/useContent";
import { useTitle } from "../../hooks/useTitle";
import { resolveTheme } from "../../theme/theme";
import type { User } from "../../types";
import { pageLabel } from "../../utils/format";
import { socialPlatforms } from "../../utils/linkIcon";
import { buildPage, withSamples } from "../../utils/page";

/** Accept a bare email address, or a phone-style mailto, for the email row. */
const socialUrl = (platform: string, url: string) =>
  platform === "email" && !/^mailto:/i.test(url) ? `mailto:${url.trim()}` : url;

/** Shrink to 512px before upload, so phone photos fit the 2 MB limit. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file; // a canvas would drop the animation
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const size = Math.min(512, side);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas
    .getContext("2d")!
    .drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode"))), "image/webp", 0.9),
  );
}

export default function Profile() {
  useTitle("Profile | Linktree");
  const user = useUser();
  const { setUser } = useAuth();
  const { links, notes, collections } = useContent();
  const picker = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    username: user.username,
    display_name: user.display_name ?? "",
    bio: user.bio ?? "",
    socials: user.socials,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const setSocial = (index: number, patch: Partial<(typeof form.socials)[number]>) =>
    set({ socials: form.socials.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  const addSocial = () => {
    const used = new Set(form.socials.map((s) => s.platform));
    const next = socialPlatforms.find((p) => !used.has(p.key)) ?? socialPlatforms[0];
    set({ socials: [...form.socials, { platform: next.key, url: "" }] });
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { username, ...rest } = form;
    try {
      const res = await api.put<User>("/me", {
        ...rest,
        // Only sent when changed: older usernames may not meet today's rules.
        ...(username !== user.username && { username }),
        socials: form.socials
          .filter((s) => s.url.trim())
          .map((s) => ({ ...s, url: socialUrl(s.platform, s.url) })),
      });
      setUser(res.data);
      set({ username: res.data.username, socials: res.data.socials });
      toast.success("Profile saved");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const image = await shrink(file).catch(() => null);
      if (!image) return void toast.error("That file isn't an image this browser can read.");
      const body = new FormData();
      body.append("file", image, "avatar");
      setUser((await api.post<User>("/me/avatar", body)).data);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const removeAvatar = async () => {
    try {
      setUser((await api.delete<User>("/me/avatar")).data);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const draft: User = {
    ...user,
    ...form,
    username: form.username || user.username,
    socials: form.socials.filter((s) => s.url.trim()),
  };

  return (
    <>
      <PageHeader title="Profile">The top of your page: who you are and where to find you.</PageHeader>
      <div className="grid gap-10 lg:grid-cols-[1fr_19rem]">
        <form onSubmit={save} noValidate className="card flex flex-col gap-6 self-start p-5 sm:p-6">
          <div className="flex items-center gap-5">
            <Avatar src={user.avatar_url} name={user.username} className="size-20 text-2xl" />
            <div>
              <input
                ref={picker}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={upload}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  busy={uploading}
                  onClick={() => picker.current?.click()}
                >
                  {user.avatar_url ? "Change picture" : "Upload picture"}
                </Button>
                {user.avatar_url && (
                  <Button variant="quiet" size="sm" onClick={removeAvatar}>
                    Remove
                  </Button>
                )}
              </div>
              <p className="mt-2 text-sm text-muted">PNG, JPEG, WebP or GIF. Cropped to a square.</p>
            </div>
          </div>

          <Field label="Name">
            {(props) => (
              <input
                {...props}
                maxLength={60}
                autoComplete="name"
                className="field"
                value={form.display_name}
                onChange={(e) => set({ display_name: e.target.value })}
              />
            )}
          </Field>
          <Field
            label="Username"
            hint={
              form.username === user.username
                ? pageLabel(user.username)
                : `Your page moves to ${pageLabel(form.username || "username")}. Old links and QR codes stop working.`
            }
          >
            {(props) => (
              <input
                {...props}
                maxLength={30}
                autoCapitalize="none"
                spellCheck={false}
                className="field"
                value={form.username}
                onChange={(e) => set({ username: e.target.value.toLowerCase() })}
              />
            )}
          </Field>
          <Field label="Bio" hint={`${form.bio.length} of 200 characters`}>
            {(props) => (
              <textarea
                {...props}
                rows={3}
                maxLength={200}
                className="field"
                value={form.bio}
                onChange={(e) => set({ bio: e.target.value })}
              />
            )}
          </Field>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Social links</legend>
            <p className="mb-3 text-sm text-muted">Shown as icons under your bio.</p>
            <ul className="flex flex-col gap-2">
              {form.socials.map((social, i) => (
                <li key={i} className="flex gap-2">
                  <select
                    aria-label="Platform"
                    className="field w-32! shrink-0"
                    value={social.platform}
                    onChange={(e) => setSocial(i, { platform: e.target.value })}
                  >
                    {socialPlatforms.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    aria-label="Address"
                    placeholder={social.platform === "email" ? "you@example.com" : "Full address"}
                    autoCapitalize="none"
                    spellCheck={false}
                    className="field"
                    value={social.url.replace(/^mailto:/i, "")}
                    onChange={(e) => setSocial(i, { url: e.target.value })}
                  />
                  <IconButton
                    label="Remove social link"
                    className="self-center"
                    onClick={() => set({ socials: form.socials.filter((_, j) => j !== i) })}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                </li>
              ))}
            </ul>
            {form.socials.length < 10 && (
              <Button variant="secondary" size="sm" className="mt-3" onClick={addSocial}>
                <Plus className="size-4" /> Add social link
              </Button>
            )}
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <Button type="submit" busy={busy} className="self-start">
            Save profile
          </Button>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-9">
            <PagePreview
              page={withSamples(buildPage(draft, links, notes, collections))}
              theme={resolveTheme(user.theme)}
              className="h-[min(38rem,calc(100dvh-5rem))]"
            />
          </div>
        </aside>
      </div>
    </>
  );
}
