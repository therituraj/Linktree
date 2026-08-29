// import { useEffect, useState } from "react"
// import api from "../../api/AxiosInstance"

// const Profile = () => {
//     const [profileData,setProfileData] = useState({})

//     useEffect(()=>{
//         const ProfileInfo = async() => {
//             const res = await api.get('/me')
//             console.log(res.data)
//             setProfileData(res.data)
//         }
//         ProfileInfo()
//     },[])

//   return (
//     <div>Profile

//         {profileData && (
//             <>
//                 <p>Id: {profileData.id}</p>
//                 <p>Username: @{profileData.username}</p>
//                 <p>email: {profileData.email}</p>
//             </>
//         )}

//     </div>
//   )
// }

// export default Profile
import { useEffect, useState,type ChangeEvent } from "react";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import PhoneMockup from "../../components/PhoneMockup";
import { Camera, Check, Loader2 } from "lucide-react";

interface ProfileData {
  id?: number | string;
  username?: string;
  email?: string;
  bio?: string;
  avatar_url?: string;
}

interface LinkItem {
  id: number | string;
  title: string;
  url: string;
  is_public: boolean;
}

interface ProfileForm {
  username: string;
  bio: string;
  avatar_url: string;
}

const emptyForm: ProfileForm = { username: "", bio: "", avatar_url: "" };

const Profile = () => {
  const [profileData, setProfileData] = useState<ProfileData>({});
  const [form, setForm] = useState<ProfileForm>(emptyForm);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/me");
        setProfileData(res.data);
        setForm({
          username: res.data.username ?? "",
          bio: res.data.bio ?? "",
          avatar_url: res.data.avatar_url ?? "",
        });
      } catch {
        setError("Couldn't load your profile. Try refreshing.");
      } finally {
        setLoading(false);
      }

      // Preview uses the user's real links when available; the phone
      // still renders fine without this if the endpoint isn't ready yet.
      try {
        const linkRes = await api.get("/links");
        setLinks(linkRes.data ?? []);
      } catch {
        /* preview degrades gracefully */
      }
    };
    load();
  }, []);

  const handleChange =
    (field: keyof ProfileForm) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setSaved(false);
    };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await api.put("/me", form);
      setProfileData((prev) => ({ ...prev, ...res.data }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Couldn't save your changes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const initials = (form.username || profileData.username || "?").slice(0, 2).toUpperCase();

  if (loading) {
    return (
      <DashboardLayout title="Profile" subtitle="Manage your public identity">
        <div className="flex items-center gap-2 text-sm text-mist-dim">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your profile...
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Profile" subtitle={`@${profileData.username ?? ""}`}>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Left: account summary + edit form */}
        <div className="flex flex-col gap-6">
          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">account</p>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 rounded-full bg-spectrum-linear p-0.5">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-ink font-display text-lg font-bold text-mist">
                  {form.avatar_url ? (
                    <img src={form.avatar_url} alt={form.username} className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-mist">
                  {profileData.username}
                </p>
                <p className="truncate font-mono text-xs text-mist-dim">{profileData.email}</p>
                <p className="mt-1 font-mono text-[11px] text-mist-dim">ID: {profileData.id}</p>
              </div>
            </div>
          </div>

          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">edit profile</p>

            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-mist-dim">Username</span>
                <input
                  value={form.username}
                  onChange={handleChange("username")}
                  placeholder="jaytee"
                  className="rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none transition-colors focus:border-white/25"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-mist-dim">Bio</span>
                <textarea
                  value={form.bio}
                  onChange={handleChange("bio")}
                  rows={3}
                  maxLength={160}
                  placeholder="Tell people what they're clicking into..."
                  className="resize-none rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none transition-colors focus:border-white/25"
                />
                <span className="self-end font-mono text-[10px] text-mist-dim">
                  {form.bio.length}/160
                </span>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-mist-dim">Avatar URL</span>
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 shrink-0 text-mist-dim" />
                  <input
                    value={form.avatar_url}
                    onChange={handleChange("avatar_url")}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-white/3 px-3.5 py-2.5 text-sm text-mist outline-none transition-colors focus:border-white/25"
                  />
                </div>
              </label>

              {error && <p className="text-xs text-pink">{error}</p>}

              <div className="mt-2">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary py-2.5! text-sm! disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : saved ? (
                    <Check className="h-4 w-4" />
                  ) : null}
                  {saving ? "Saving..." : saved ? "Saved" : "Save changes"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: full-height live preview */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="eyebrow mb-4">live preview</p>
          <div className="h-[calc(100vh-11rem)] min-h-[520px]">
            <PhoneMockup>
              <div className="flex flex-col items-center">
                <div className="h-16 w-16 overflow-hidden rounded-full bg-spectrum-linear p-0.5">
                  <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-ink font-display text-sm font-bold text-mist">
                    {form.avatar_url ? (
                      <img src={form.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                </div>
                <p className="mt-3 font-display text-sm font-semibold text-mist">
                  @{form.username || "username"}
                </p>
                {form.bio && (
                  <p className="mt-1.5 text-center text-[11px] leading-snug text-mist-dim">
                    {form.bio}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                {links.filter((l) => l.is_public).length === 0 && (
                  <p className="mt-4 text-center text-[11px] text-mist-dim">
                    No public links yet.
                  </p>
                )}
                {links
                  .filter((l) => l.is_public)
                  .map((l) => (
                    <div
                      key={l.id}
                      className="glass truncate rounded-lg px-3 py-2.5 text-center text-[11px] font-medium text-mist"
                    >
                      {l.title}
                    </div>
                  ))}
              </div>
            </PhoneMockup>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;