import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import cisLogo from "../../assets/cis-logo.png";
import cisLogoWhite from "../../assets/cis-logo-white.png";
import { ApiError } from "../../errors/ApiError.ts";
import { authService } from "../../services/auth-service.ts";

const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-[18px] w-[18px]"
  >
    <path d="m3 3 18 18" />
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
    <path d="M9.9 5.2A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.8 17.8 0 0 1-3.2 4.1" />
    <path d="M6.2 6.2A17.6 17.6 0 0 0 2 12s3.5 7 10 7a10.9 10.9 0 0 0 4.1-.8" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    className="h-3.5 w-3.5"
  >
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
    <path d="m9.5 12 1.8 1.8 3.4-3.4" />
  </svg>
);

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      await authService.login({ username, password });
      navigate("/job-survey");
      toast.success("Signed in successfully");
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-page">
      <aside className="relative hidden w-1/2 overflow-hidden lg:flex xl:w-[53%]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-linear-to-br from-ocean-500 via-ocean-700 to-cis-navy-dark" />

          <div className="absolute -left-32 top-1/4 h-[26rem] w-[26rem] rounded-full bg-lime-500/20 blur-[130px]" />
          <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-ocean-300/20 blur-[120px]" />

          <div className="absolute -bottom-[28%] -right-[16%] h-[42rem] w-[42rem] rounded-full border border-white/10" />
          <div className="absolute -bottom-[22%] -right-[9%] h-[32rem] w-[32rem] rounded-full border border-lime-400/30" />
          <div className="absolute -bottom-[16%] -right-[3%] h-[22rem] w-[22rem] rounded-full border border-white/10" />

          <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.45)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_72%_58%,black,transparent_68%)]" />
        </div>

        <div className="relative z-10 flex h-full w-full flex-col p-12 xl:p-16">
          <img
            src={cisLogoWhite}
            alt="CIS — Container Inspection System"
            className="h-auto w-36 xl:w-40"
          />

          <div className="mt-auto max-w-lg pt-16">
            <p className="flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-lime-300">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-lime-400" />
              Container Inspection Platform
            </p>

            <h1 className="mt-5 text-[2.15rem] font-semibold leading-[1.16] tracking-tight text-white xl:text-[2.6rem]">
              Faster inspections, more reliable results.
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75 xl:text-base">
              Record findings, upload documentation, and issue inspection
              reports in a single workflow.
            </p>
          </div>

          <p className="mt-14 text-xs text-white/70">
            © 2026 CIS — Container Inspection System
          </p>
        </div>
      </aside>

      <main className="relative flex w-full flex-col overflow-hidden bg-page px-5 py-8 sm:px-10 lg:w-1/2 lg:px-14 xl:w-[47%] xl:px-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-44 h-[28rem] w-[28rem] rounded-full bg-ocean-100/60 blur-[120px] dark:bg-ocean-900/30" />
          <div className="absolute -bottom-44 -left-32 h-[24rem] w-[24rem] rounded-full bg-lime-100/50 blur-[120px] dark:bg-lime-900/10" />
        </div>

        <div className="relative z-10 lg:hidden">
          <img
            src={cisLogo}
            alt="CIS — Container Inspection System"
            className="h-auto w-28"
          />
        </div>

        <div className="relative z-10 flex flex-1 items-center justify-center py-12 lg:py-0">
          <div className="w-full max-w-[400px]">
            <div className="mb-8">
              <p className="flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                <span aria-hidden="true" className="h-px w-6 bg-accent" />
                Welcome back
              </p>

              <h2 className="mt-4 text-[1.75rem] font-semibold tracking-tight text-ink sm:text-3xl">
                Sign in to the inspection portal
              </h2>

              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                Access your dashboard, survey history, and container inspection
                documentation in one place.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  Username
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink-muted/70">
                    <UserIcon />
                  </span>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Enter your username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    required
                    className="h-12 w-full rounded-xl border-2 border-line bg-page pl-11 pr-4 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-4 focus:ring-focus/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  Password
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink-muted/70">
                    <LockIcon />
                  </span>

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="h-12 w-full rounded-xl border-2 border-line bg-page pl-11 pr-12 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-4 focus:ring-focus/15"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted/70 transition hover:bg-line/10 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-focus/40"
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-14 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-focus/20 focus-visible:ring-offset-2 focus-visible:ring-offset-page disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <p className="mt-5 flex items-center gap-2 text-[0.7rem] text-ink-muted">
              <ShieldCheckIcon />
              Restricted access for registered users
            </p>

            <div className="mt-8 border-t border-line/15 pt-5">
              <p className="text-xs leading-relaxed text-ink-muted">
                Need access?{" "}
                <span className="font-medium text-ink">
                  Contact your CIS administrator.
                </span>
              </p>
            </div>

            <p className="mt-3 text-[0.68rem] text-ink-muted/60">
              Demo access:{" "}
              <span className="font-mono text-ink-muted/80">admin</span>
              {" / "}
              <span className="font-mono text-ink-muted/80">admin123</span>
            </p>

            <Link
              to="/docs"
              className="mt-4 inline-flex text-xs font-medium text-primary transition-colors hover:underline"
            >
              View prototype documentation →
            </Link>
          </div>
        </div>

        <p className="relative z-10 mt-6 text-center text-xs text-ink-muted/70 lg:hidden">
          © 2026 CIS — Container Inspection System
        </p>
      </main>
    </div>
  );
};

export default LoginPage;
