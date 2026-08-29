import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Zap, Mail, Lock } from "lucide-react";
import gsap from "gsap";
import api from "../../api/AxiosInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { signInSchema } from "../../schemas/authSchema";


export default function SignIn() {
  const [showPassword, setShowPassword] = useState(false);
  const pageRef = useRef(null);

  const navigate = useNavigate()
  const [email,setEmail] = useState("")
  const [password,setPassword] = useState("")


  useEffect(() => {
    const token = localStorage.getItem("access_token");

    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  // const login = async () =>{
  //   try {
  //     const result = await api.post("/signin",{email,password})
  //     console.log(result.data)
      
  //   } catch (error) {
  //     toast.error(error)
  //     console.log({email,password})
  //   }
    
  // }


  const login = async () => {
    // -----------------------------
    // Validate form with Zod
    // -----------------------------

    const validation = signInSchema.safeParse({
      email,
      password,
    });

    if (!validation.success) {
      const firstError =
        validation.error.issues[0]?.message;

      toast.error(firstError || "Please check your form");

      return;
    }

    try {
      // setLoading(true);

      // -----------------------------
      // API request
      // -----------------------------

      const result = await api.post("/signin", {
        email,
        password,
      });

      console.log(result.data);

      // -----------------------------
      // Save JWT
      // -----------------------------

      localStorage.setItem(
        "access_token",
        result.data.access_token
      );
      localStorage.setItem(
        "username",
        result.data.user.username
      );

      // -----------------------------
      // Success toast
      // -----------------------------

      toast.success("Login successful!");

      // -----------------------------
      // Redirect
      // -----------------------------

      navigate("/dashboard");

    } catch (error: any) {
      console.error(error);

      const message =
        error.response?.data?.detail ||
        "Something went wrong. Please try again.";

      toast.error(message);

    } finally {
      // setLoading(false);
    }
  };


  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Respect reduced-motion preferences
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /*
         * --------------------------------
         * INITIAL PAGE ENTRANCE
         * --------------------------------
         */
        const tl = gsap.timeline({
          defaults: {
            ease: "power3.out",
          },
        });

        tl.from(".signin-left", {
          x: -80,
          opacity: 0,
          duration: 0.9,
        })
          .from(
            ".signin-right",
            {
              x: 60,
              opacity: 0,
              duration: 0.8,
            },
            "-=0.55"
          )
          .from(
            ".signin-brand",
            {
              scale: 0,
              rotate: -20,
              opacity: 0,
              duration: 0.65,
              ease: "back.out(1.8)",
            },
            "-=0.5"
          )
          .from(
            ".signin-copy > *",
            {
              y: 25,
              opacity: 0,
              stagger: 0.12,
              duration: 0.65,
            },
            "-=0.35"
          )
          .from(
            ".signin-form-header > *",
            {
              y: 25,
              opacity: 0,
              stagger: 0.1,
              duration: 0.55,
            },
            "-=0.4"
          )
          .from(
            ".signin-field",
            {
              y: 20,
              opacity: 0,
              stagger: 0.12,
              duration: 0.5,
            },
            "-=0.25"
          )
          .from(
            ".signin-submit",
            {
              y: 15,
              opacity:0,
              scale: 0.97,
              duration: 0.5,
            },
            "-=0.15"
          )
          .from(
            ".signin-divider",
            {
              opacity: 0,
              duration: 0.4,
            },
            "-=0.1"
          )
          .from(
            ".signin-social",
            {
              y: 15,
              opacity: 0,
              stagger: 0.1,
              duration: 0.45,
            }
          );

        /*
         * --------------------------------
         * PRISM ROTATION
         * --------------------------------
         */
        gsap.to(".signin-prism", {
          rotation: 360,
          duration: 20,
          repeat: -1,
          ease: "none",
        });

        /*
         * --------------------------------
         * PRISM FLOAT / SCALE
         * --------------------------------
         */
        gsap.to(".signin-prism", {
          scale: 1.08,
          opacity: 0.55,
          duration: 3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * LEFT CONTENT FLOAT
         * --------------------------------
         */
        gsap.to(".signin-copy", {
          y: -8,
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * ZAP ICON FLOAT
         * --------------------------------
         */
        gsap.to(".signin-brand-icon", {
          y: -5,
          rotate: 3,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        /*
         * --------------------------------
         * FORM INPUT FOCUS
         * --------------------------------
         */
        const inputs = document.querySelectorAll(".signin-input");

        inputs.forEach((input) => {
          const wrapper = input.closest(".signin-input-wrapper");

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
         * LOGIN BUTTON HOVER
         * --------------------------------
         */
        const submitButton = document.querySelector(".signin-submit");
        gsap.to(submitButton,{
          opacity:1,
          delay:3,
        })
        if (submitButton) {
          submitButton.addEventListener("mouseenter", () => {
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

  return (
    <div
      ref={pageRef}
      className="grid min-h-[calc(100vh-64px)] md:grid-cols-2"
    >
      {/* ================= LEFT PANEL ================= */}

      <div className="signin-left relative hidden items-center justify-center overflow-hidden bg-ink p-12 md:flex">
        {/* Decorative prism */}

        <div className="signin-prism prism-ring left-1/2 top-1/2 h-95 w-95 -translate-x-1/2 -translate-y-1/2 opacity-40" />

        {/* Secondary glow */}

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/10 blur-3xl" />

        <div className="signin-copy relative max-w-sm">
          <span className="signin-brand flex h-12 w-12 items-center justify-center rounded-xl bg-spectrum-linear">
            <Zap
              className="signin-brand-icon h-6 w-6 text-void"
              strokeWidth={2.5}
              fill="currentColor"
            />
          </span>

          <h2 className="mt-8 font-display text-3xl font-bold leading-tight text-mist">
            Welcome back to the page that carries everything you make.
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-mist-dim">
            "I moved from five different bio links to one linktree. My click
            rate doubled in a week."
          </p>

          <p className="mt-2 font-mono text-xs text-mist-dim">
            — @rae, illustrator
          </p>
        </div>
      </div>

      {/* ================= RIGHT PANEL ================= */}

      <div className="signin-right flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          {/* Header */}

          <div className="signin-form-header">
            <span className="eyebrow">log in</span>

            <h1 className="mt-2 font-display text-3xl font-bold text-mist">
              Good to see you.
            </h1>

            <p className="mt-2 text-sm text-mist-dim">
              New here?{" "}
              <Link
                to="/signup"
                className="text-cyan transition-colors hover:underline"
              >
                Claim your linktree
              </Link>
            </p>
          </div>

          {/* Form */}

          <form
            className="mt-8 flex flex-col gap-4"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Email */}

            <div className="signin-field">
              <label className="mb-1.5 block text-xs font-medium text-mist-dim">
                Email
              </label>

              <div className="signin-input-wrapper relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />

                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e)=>setEmail(e.target.value)}
                  className="signin-input input-field pl-10"
                />
              </div>
            </div>

            {/* Password */}

            <div className="signin-field">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-medium text-mist-dim">
                  Password
                </label>

                <a
                  href="#"
                  className="text-xs text-cyan transition-colors hover:underline"
                >
                  Forgot?
                </a>
              </div>

              <div className="signin-input-wrapper relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-dim" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                  className="signin-input input-field pl-10 pr-10"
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

            {/* Submit */}

            <button
              type="submit"
              onClick={login}
              className="signin-submit btn-primary mt-2 w-full"
            >
              Log in
            </button>
          </form>

          {/* Divider */}

          <div className="signin-divider my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />

            <span className="text-xs text-mist-dim">
              or continue with
            </span>

            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Social buttons */}

          <div className="grid grid-cols-2 gap-3">
            <button className="signin-social btn-ghost py-2.5! text-sm">
              Google
            </button>

            <button className="signin-social btn-ghost py-2.5! text-sm">
              Apple
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}