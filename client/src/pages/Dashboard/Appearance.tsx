import { useEffect, useState } from "react";
import api from "../../api/AxiosInstance";
import DashboardLayout from "../../Layouts/DashboardLayout";
import PhoneMockup from "../../components/PhoneMockup";
import {
  type LinkPageTheme,
  defaultTheme,
  accentSwatches,
  radiusClass,
  fontClass,
  backgroundStyle,
  buttonVisualProps,
} from "../lib/theme.tsx";
import { Check, Loader2 } from "lucide-react";

const backgroundOptions: { label: string; value: LinkPageTheme["background"] }[] = [
  { label: "Void", value: "void" },
  { label: "Gradient", value: "gradient" },
  { label: "Solid", value: "solid" },
];

const buttonStyleOptions: { label: string; value: LinkPageTheme["buttonStyle"] }[] = [
  { label: "Glass", value: "glass" },
  { label: "Solid", value: "solid" },
  { label: "Outline", value: "outline" },
];

const radiusOptions: { label: string; value: LinkPageTheme["buttonRadius"] }[] = [
  { label: "Sharp", value: "sharp" },
  { label: "Rounded", value: "rounded" },
  { label: "Pill", value: "pill" },
];

const fontOptions: { label: string; value: LinkPageTheme["font"] }[] = [
  { label: "Display", value: "display" },
  { label: "Mono", value: "mono" },
  { label: "Sans", value: "sans" },
];

const sampleLinks = [
  { id: 1, title: "New single — out now" },
  { id: 2, title: "Behind the scenes" },
  { id: 3, title: "Shop the merch drop" },
];

const Appearance = () => {
  const [theme, setTheme] = useState<LinkPageTheme>(defaultTheme);
  const [username, setUsername] = useState("username");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/me");
        setUsername(res.data.username ?? "username");
        if (res.data.theme) setTheme({ ...defaultTheme, ...res.data.theme });
      } catch {
        setError("Couldn't load your appearance settings.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const update = (patch: Partial<LinkPageTheme>) => {
    setTheme((t) => ({ ...t, ...patch }));
    setSaved(false);
  };

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      // Adjust to your backend's real route/shape, e.g. PUT /me { theme }.
      await api.put("/me/theme", { theme });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError("Couldn't save your changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Appearance" subtitle="Customize your public page">
        <div className="flex items-center gap-2 text-sm text-mist-dim">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading...
        </div>
      </DashboardLayout>
    );
  }

  const previewBtn = buttonVisualProps(theme);

  return (
    <DashboardLayout title="Appearance" subtitle="Customize your public page">
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          {/* Background */}
          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">background</p>
            <div className="flex flex-wrap gap-2">
              {backgroundOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update({ background: opt.value })}
                  className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                    theme.background === opt.value
                      ? "bg-spectrum-linear text-void"
                      : "bg-white/5 text-mist-dim hover:text-mist"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {theme.background === "gradient" && (
              <div className="mt-4 flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs text-mist-dim">
                  From
                  <input
                    type="color"
                    value={theme.gradientFrom ?? "#0b0b12"}
                    onChange={(e) => update({ gradientFrom: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs text-mist-dim">
                  To
                  <input
                    type="color"
                    value={theme.gradientTo ?? "#1a1025"}
                    onChange={(e) => update({ gradientTo: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent"
                  />
                </label>
              </div>
            )}

            {theme.background === "solid" && (
              <div className="mt-4">
                <label className="flex items-center gap-2 text-xs text-mist-dim">
                  Color
                  <input
                    type="color"
                    value={theme.backgroundColor ?? "#0b0b12"}
                    onChange={(e) => update({ backgroundColor: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded-lg border border-white/10 bg-transparent"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Accent */}
          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">accent color</p>
            <div className="flex flex-wrap items-center gap-3">
              {accentSwatches.map((swatch) => (
                <button
                  key={swatch.value}
                  onClick={() => update({ accent: swatch.value })}
                  aria-label={swatch.name}
                  className="h-9 w-9 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: swatch.value,
                    borderColor: theme.accent === swatch.value ? "#f5f4f8" : "transparent",
                  }}
                />
              ))}
              <input
                type="color"
                value={theme.accent}
                onChange={(e) => update({ accent: e.target.value })}
                aria-label="Custom accent color"
                className="h-9 w-9 cursor-pointer rounded-full border border-white/10 bg-transparent"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">link buttons</p>
            <div className="flex flex-col gap-4">
              <div>
                <p className="mb-2 text-xs text-mist-dim">Style</p>
                <div className="flex flex-wrap gap-2">
                  {buttonStyleOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => update({ buttonStyle: opt.value })}
                      className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                        theme.buttonStyle === opt.value
                          ? "bg-spectrum-linear text-void"
                          : "bg-white/5 text-mist-dim hover:text-mist"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-mist-dim">Corners</p>
                <div className="flex flex-wrap gap-2">
                  {radiusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => update({ buttonRadius: opt.value })}
                      className={`px-4 py-2 text-xs font-medium transition-colors ${radiusClass(opt.value)} ${
                        theme.buttonRadius === opt.value
                          ? "bg-spectrum-linear text-void"
                          : "bg-white/5 text-mist-dim hover:text-mist"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="glass rounded-2xl p-6">
            <p className="eyebrow mb-4">typography</p>
            <div className="flex flex-wrap gap-2">
              {fontOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update({ font: opt.value })}
                  className={`rounded-xl px-4 py-2 text-xs font-medium transition-colors ${fontClass(opt.value)} ${
                    theme.font === opt.value
                      ? "bg-spectrum-linear text-void"
                      : "bg-white/5 text-mist-dim hover:text-mist"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-pink">{error}</p>}

          <div>
            <button
              onClick={save}
              disabled={saving}
              className="btn-primary py-2.5! text-sm! disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : saved ? (
                <Check className="h-4 w-4" />
              ) : null}
              {saving ? "Saving..." : saved ? "Saved" : "Save appearance"}
            </button>
          </div>
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-8 lg:self-start">
          <p className="eyebrow mb-4">live preview</p>
          <div className="h-[calc(100vh-11rem)] min-h-[520px]">
            <PhoneMockup>
              <div
                style={backgroundStyle(theme)}
                className="-mx-5 -my-10 flex h-[calc(100%+5rem)] flex-col items-center px-5 pb-6 pt-10"
              >
                <div className="h-14 w-14 rounded-full p-0.5" style={{ background: theme.accent }}>
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-mist">
                    {username.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <p className={`mt-3 text-sm font-semibold text-mist ${fontClass(theme.font)}`}>
                  @{username}
                </p>

                <div className="mt-6 flex w-full flex-col gap-2.5">
                  {sampleLinks.map((l) => (
                    <div
                      key={l.id}
                      style={previewBtn.style}
                      className={`truncate px-3 py-2.5 text-center text-[11px] font-medium ${radiusClass(
                        theme.buttonRadius
                      )} ${fontClass(theme.font)} ${previewBtn.className}`}
                    >
                      {l.title}
                    </div>
                  ))}
                </div>
              </div>
            </PhoneMockup>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Appearance;