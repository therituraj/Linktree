import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Zap,
  Mail,
  Lock,
  User,
  Check,
} from "lucide-react";
import gsap from "gsap";
import api from "../../api/AxiosInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { signUpSchema } from "../../schemas/authSchema";

export default function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [username, setUsername] = useState("");
  const [agreed, setAgreed] = useState(false);

  const pageRef = useRef(null);
  const previousHandle = useRef("");
  const navigate = useNavigate()

  const signup = async() => {

    const validation = signUpSchema.safeParse({
      username,
      email,
      password,
    });

    if (!validation.success) {
      const firstError =
        validation.error.issues[0]?.message;

      toast.error(firstError || "Please check your form");

      return;
    }
    try{
      const result = await api.post("/signup",{email,password,username})
      console.log(result.data)
      toast.success("Account created successfully. ")
      navigate('/signin')
    }catch (error: any) {
      console.error(error);

      const message =
        error.response?.data?.detail ||
        "Something went wrong. Please try again.";

      toast.error(message);

    }
  }


  const cleanHandle = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /*
         * --------------------------------
         * INITIAL ENTRANCE
         * --------------------------------
         */
        const tl = gsap.timeline({
          defaults: {
            ease: "power3.out",
          },
        });

        tl.from(".signup-left", {
          x: -60,
          opacity: 0,
          duration: 0.8,
        })
          .from(
            ".signup-right",
            {
              x: 80,
              opacity: 0,
              duration: 0.9,
            },
            "-=0.55"
          )
          .from(
            ".signup-brand",
            {
              scale: 0,
              rotate: -25,
              opacity: 0,
              duration: 0.65,
              ease: "back.out(1.8)",
            },
            "-=0.5"
          )
          .from(
            ".signup-copy > *",
            {
              y: 25,
              opacity: 0,
              stagger: 0.12,
              duration: 0.6,
            },
            "-=0.35"
          )
          .from(
            ".signup-header > *",
            {
              y: 25,
              opacity: 0,
              stagger: 0.1,
              duration: 0.55,
            },
            "-=0.4"
          )
          .from(
            ".signup-field",
            {
              y: 20,
              opacity: 0,
              stagger: 0.1,
              duration: 0.5,
            },
            "-=0.25"
          )
          .from(
            ".signup-agreement",
            {
              y: 15,
              opacity: 0,
              duration: 0.45,
            },
            "-=0.15"
          )
          .from(
            ".signup-submit",
            {
              y: 15,
              opacity: 0,
              scale: 0.97,
              duration: 0.5,
            }
          );

        /*
         * --------------------------------
         * PRISM ROTATION
         * --------------------------------
         */
        gsap.to(".signup-prism", {
          rotation: 360,
          duration: 24,
          repeat: -1,
          ease: "none",
        });

        /*
         * --------------------------------
         * PRISM BREATHING
         * --------------------------------
         */
        gsap.to(".signup-prism", {
          scale: 1.08,
          opacity: 0.55,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * LEFT CONTENT FLOAT
         * --------------------------------
         */
        gsap.to(".signup-copy", {
          y: -8,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * LOGO FLOAT
         * --------------------------------
         */
        gsap.to(".signup-brand-icon", {
          y: -5,
          rotate: 3,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * BENEFIT LIST
         * --------------------------------
         */
        gsap.from(".signup-benefit", {
          x: 25,
          opacity: 0,
          stagger: 0.15,
          duration: 0.55,
          delay: 0.2,
          ease: "power3.out",
        });

        /*
         * --------------------------------
         * INPUT FOCUS MICRO ANIMATION
         * --------------------------------
         */
        const inputs = document.querySelectorAll(".signup-input");

        inputs.forEach((input) => {
          const wrapper = input.closest(".signup-input-wrapper");

          if (!wrapper) return;

          input.addEventListener("focus", () => {
            gsap.to(wrapper, {
              y: -2,
              scale: 1.01,
              duration: 0.25,
              ease: "power2.out",
            });
          });

          input.addEventListener("blur", () => {
            gsap.to(wrapper, {
              y: 0,
              scale: 1,
              duration: 0.25,
              ease: "power2.out",
            });
          });
        });

        /*
         * --------------------------------
         * SUBMIT BUTTON HOVER
         * --------------------------------
         */
        const submitButton = document.querySelector(".signup-submit");
         gsap.to(submitButton,{
          opacity:1,
          delay:3,
        })
        if (submitButton) {
          submitButton.addEventListener("mouseenter", () => {
            if (submitButton.disabled) return;

            gsap.to(submitButton, {
              y: -2,
              scale: 1.015,
              duration: 0.25,
              ease: "power2.out",
            });
          });

          submitButton.addEventListener("mouseleave", () => {
            gsap.to(submitButton, {
              y: 0,
              scale: 1,
              duration: 0.25,
              ease: "power2.out",
            });
          });
        }
      });

      return () => mm.revert();
    }, pageRef);

    return () => ctx.revert();
  }, []);

  /*
   * --------------------------------
   * HANDLE CONFIRMATION ANIMATION
   * --------------------------------
   */
  useEffect(() => {
    if (!cleanHandle) {
      previousHandle.current = "";
      return;
    }

    if (cleanHandle === previousHandle.current) return;

    previousHandle.current = cleanHandle;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".handle-confirmation",
        {
          y: -6,
          opacity: 0,
          scale: 0.96,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: "back.out(1.7)",
        }
      );

      gsap.fromTo(
        ".handle-check",
        {
          scale: 0,
          rotate: -45,
        },
        {
          scale: 1,
          rotate: 0,
          duration: 0.45,
          ease: "back.out(2)",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [cleanHandle]);

  return (
    <div
      ref={pageRef}
      className="grid min-h-[calc(100vh-64px)] md:grid-cols-2"
    >
      {/* ================= LEFT / FORM ================= */}

      <div className="signup-left flex items-center justify-center px-6 py-16 md:order-1">
        <div className="w-full max-w-sm">
          {/* Header */}

          <div className="signup-header">
            <span className="eyebrow">create your linktree</span>

            <h1 className="mt-2 font-display text-3xl font-bold text-mist">
              Let's set up your page.
            </h1>

            <p className="mt-2 text-sm text-mist-dim">
              Already have a linktree?{" "}
              <Link
                to="/signin"
                className="text-cyan transition-colors hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* Form */}

          <form
            className="mt-8 flex flex-col gap-4"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Handle */}

            <div className="signup-field">
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Your linktree handle
              </label>

              <div className="signup-input-wrapper flex items-center rounded-xl border border-white/10 bg-white/4 pl-4 transition-colors focus-within:border-cyan/50">
                <User className="h-4 w-4 shrink-0 text-mist-dim" />

                <span className="pl-2 font-mono text-sm text-mist-dim">
                  linktree.to/
                </span>

                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourname"
                  className="signup-input w-full bg-transparent py-3 pr-3 font-mono text-sm text-mist outline-none placeholder:text-mist-dim/50"
                />
              </div>

              {cleanHandle && (
                <p className="handle-confirmation mt-1.5 flex items-center gap-1 font-mono text-xs text-cyan">
                  <Check className="handle-check h-3 w-3" />
                  linktree.to/{cleanHandle} is yours
                </p>
              )}
            </div>

            {/* Email */}

            <div className="signup-field">
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Email
              </label>

              <div className="signup-input-wrapper relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />

                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="signup-input input-field pl-10"
                />
              </div>
            </div>

            {/* Password */}

            <div className="signup-field">
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Password
              </label>

              <div className="signup-input-wrapper relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="At least 8 characters"

                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="signup-input input-field pl-10 pr-10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mist-dim transition-colors hover:text-mist"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms */}

            <label className="signup-agreement flex items-start gap-2.5 text-xs text-mist-dim">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/4 accent-pink"
              />

              <span>
                I agree to the Terms of Service and Privacy Policy.
              </span>
            </label>

            {/* Submit */}

            <button
              type="submit"
              disabled={!agreed}
              onClick={signup}
              className="signup-submit btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-40"
            >
              Create my linktree
            </button>
          </form>
        </div>
      </div>

      {/* ================= RIGHT / VISUAL ================= */}

      <div className="signup-right relative hidden items-center justify-center overflow-hidden bg-ink p-12 md:order-2 md:flex">
        {/* Main prism */}

        <div className="signup-prism prism-ring left-1/2 top-1/2 h-95 w-95 -translate-x-1/2 -translate-y-1/2 opacity-40" />

        {/* Ambient glow */}

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/10 blur-3xl" />

        {/* Content */}

        <div className="signup-copy relative max-w-sm">
          <span className="signup-brand flex h-12 w-12 items-center justify-center rounded-xl bg-spectrum-linear">
            <Zap
              className="signup-brand-icon h-6 w-6 text-void"
              strokeWidth={2.5}
              fill="currentColor"
            />
          </span>

          <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-mist">
            Your handle is claimed the moment you sign up.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-mist-dim">
            Free forever on Starter. Upgrade any time for custom domains and
            deeper analytics.
          </p>

          <ul className="mt-6 space-y-2 text-sm text-mist-dim">
            {[
              "Unlimited links",
              "Click analytics",
              "Custom themes",
            ].map((f) => (
              <li
                key={f}
                className="signup-benefit flex items-center gap-2"
              >
                <Check className="h-3.5 w-3.5 text-cyan" />
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}