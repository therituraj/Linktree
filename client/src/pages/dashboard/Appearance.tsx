import { useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import api, { errorMessage } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import PagePreview from "../../components/PagePreview";
import { Button, Segmented } from "../../components/ui";
import { useAuth, useUser } from "../../context/auth";
import { useContent } from "../../hooks/useContent";
import { useTitle } from "../../hooks/useTitle";
import {
  buttonRadius,
  buttonStyle,
  fonts,
  pageStyle,
  presets,
  resolveTheme,
  textContrast,
  type PageTheme,
} from "../../theme/theme";
import type { User } from "../../types";
import { buildPage, withSamples } from "../../utils/page";

const same = (a: PageTheme, b: PageTheme) =>
  (Object.keys(a) as (keyof PageTheme)[]).every((key) => a[key] === b[key]);

export default function Appearance() {
  useTitle("Appearance | Linktree");
  const user = useUser();
  const { setUser } = useAuth();
  const { links, notes, collections } = useContent();
  const saved = resolveTheme(user.theme);
  const [theme, setTheme] = useState(saved);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<PageTheme>) => setTheme((t) => ({ ...t, ...patch }));
  const dirty = !same(theme, saved);

  const save = async () => {
    setBusy(true);
    try {
      setUser((await api.put<User>("/me/theme", { theme })).data);
      toast.success("Theme saved");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Appearance"
        actions={
          <>
            {dirty && (
              <Button variant="secondary" onClick={() => setTheme(saved)}>
                Undo changes
              </Button>
            )}
            <Button busy={busy} disabled={!dirty} onClick={save}>
              Save theme
            </Button>
          </>
        }
      >
        Start from a theme, then change anything about it.
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[1fr_19rem]">
        <div className="card min-w-0 divide-y divide-line">
          <Group title="Theme">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {presets.map((preset) => {
                const active = same(preset.theme, theme);
                return (
                  <button
                    key={preset.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTheme(preset.theme)}
                    className="group text-left"
                  >
                    <span
                      className={`flex h-24 flex-col justify-center gap-2 rounded-lg border px-4 ${
                        active
                          ? "border-ink outline-2 outline-ink"
                          : "border-line-strong group-hover:border-ink"
                      }`}
                      style={pageStyle(preset.theme)}
                    >
                      <span
                        className={`text-xl font-bold leading-none ${fonts[preset.theme.font].className} ${preset.theme.layout === "center" ? "text-center" : ""}`}
                      >
                        Aa
                      </span>
                      <span
                        className="h-6"
                        style={{
                          ...buttonStyle(preset.theme),
                          borderRadius: Math.min(buttonRadius[preset.theme.buttonRadius], 12) / 1.5,
                        }}
                      />
                    </span>
                    <span className={`mt-1.5 block text-sm ${active ? "font-semibold" : ""}`}>
                      {preset.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </Group>

          <Group title="Background and text">
            <Segmented
              label="Background"
              value={theme.background}
              onChange={(background) => set({ background })}
              options={[
                { value: "solid", label: "One colour" },
                { value: "gradient", label: "Gradient" },
              ]}
            />
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
              {theme.background === "solid" ? (
                <Color
                  label="Background"
                  value={theme.backgroundColor}
                  onChange={(backgroundColor) => set({ backgroundColor })}
                />
              ) : (
                <>
                  <Color
                    label="Top"
                    value={theme.gradientFrom}
                    onChange={(gradientFrom) => set({ gradientFrom })}
                  />
                  <Color
                    label="Bottom"
                    value={theme.gradientTo}
                    onChange={(gradientTo) => set({ gradientTo })}
                  />
                </>
              )}
              <Color
                label="Text"
                value={theme.textColor}
                onChange={(textColor) => set({ textColor })}
              />
            </div>
            {textContrast(theme) < 4.5 && (
              <p role="status" className="mt-4 rounded-lg bg-sun-soft px-3 py-2.5 text-sm">
                This text may be hard to read on this background. Try a darker or lighter colour.
              </p>
            )}
          </Group>

          <Group title="Links">
            <div className="flex flex-col items-start gap-4">
              <Segmented
                label="Link style"
                value={theme.buttonStyle}
                onChange={(style) => set({ buttonStyle: style })}
                options={[
                  { value: "solid", label: "Filled" },
                  { value: "outline", label: "Outline" },
                  { value: "glass", label: "Tinted" },
                  { value: "shadow", label: "Hard shadow" },
                ]}
              />
              <Segmented
                label="Corners"
                value={theme.buttonRadius}
                onChange={(radius) => set({ buttonRadius: radius })}
                options={[
                  { value: "sharp", label: "Square" },
                  { value: "rounded", label: "Rounded" },
                  { value: "pill", label: "Pill" },
                ]}
              />
              <Color label="Link colour" value={theme.accent} onChange={(accent) => set({ accent })} />
            </div>
          </Group>

          <Group title="Type and layout">
            <div className="flex flex-col items-start gap-4">
              <Segmented
                label="Font"
                value={theme.font}
                onChange={(font) => set({ font })}
                options={(Object.keys(fonts) as PageTheme["font"][]).map((key) => ({
                  value: key,
                  label: <span className={fonts[key].className}>{fonts[key].label}</span>,
                }))}
              />
              <Segmented
                label="Layout"
                value={theme.layout}
                onChange={(layout) => set({ layout })}
                options={[
                  { value: "center", label: "Centred" },
                  { value: "left", label: "Left aligned" },
                ]}
              />
            </div>
          </Group>
        </div>

        <aside>
          <div className="lg:sticky lg:top-9">
            <PagePreview
              page={withSamples(buildPage(user, links, notes, collections))}
              theme={theme}
              className="h-150 lg:h-[min(38rem,calc(100dvh-5rem))]"
            />
          </div>
        </aside>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="p-5 sm:p-6">
      <h2 className="mb-4 font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Color({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="size-10 cursor-pointer rounded-lg border border-line-strong bg-surface p-1"
      />
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-muted">{value.toUpperCase()}</span>
      </span>
    </label>
  );
}
