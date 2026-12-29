import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import loginCarImage from "../../assets/images/login-car.jpg";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { Link } from "react-router-dom";

export default function AdminLoginPage() {
  useDocumentTitle("Sign in");
  const [formState, setFormState] = useState({
    email: "",
    password: "",
    error: "",
    isLoading: false,
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, login } = useAuth();
  // Go back to the page the user wanted before being sent to /login
  const goTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  // Already signed in (for example after a refresh): skip the login page
  if (user) return <Navigate to={goTo} replace />;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Basic Form Validation
    if (!formState.email || !formState.password) {
      setFormState((prev) => ({
        ...prev,
        error: "Please enter both email and password.",
      }));
      return;
    }

    setFormState((prev) => ({ ...prev, isLoading: true, error: "" }));

    // 2. Real sign-in: the server checks the password and starts a session
    try {
      await login(formState.email.trim(), formState.password, formState.rememberMe);
      navigate(goTo, { replace: true });
    } catch (err) {
      // The server's message, e.g. "Email or password is incorrect."
      const message =
        (err as { status?: number; message?: string }).status === 0
          ? "Can't reach the server. Please check that the backend is running."
          : (err as { message?: string }).message ?? "Could not sign in. Please try again.";
      setFormState((prev) => ({ ...prev, isLoading: false, error: message }));
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#1d3a82] font-sans relative overflow-hidden flex flex-col">
      {/* Top-Left Brand Name */}
      <header className="relative z-20 px-6 pt-5 lg:px-10 lg:pt-6">
        <span className="text-2xl lg:text-3xl font-bold tracking-wide select-none">
          <span className="text-white">A</span>
          <span className="text-[#f7da58]">u</span>
          <span className="text-white">t</span>
          <span className="text-[#f7da58]">o</span>{" "}
          <span className="text-white">C</span>
          <span className="text-[#f7da58]">a</span>
          <span className="text-white">r</span>
          <span className="text-[#f7da58]">e</span>
        </span>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 lg:px-12 lg:py-8">
        <div className="relative w-full max-w-[1380px] flex items-center justify-center lg:justify-end">
          {/* Left Curved Car Showcase (tucks behind the white login card) */}
          <div
            className="hidden lg:block lg:w-[64%] absolute left-0 top-1/2 -translate-y-[44%] z-0 pointer-events-none select-none"
            aria-hidden="true"
          >
            <svg
              viewBox="-16 0 696 500"
              className="w-full h-auto drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
            >
              <defs>
                <clipPath id="autoCareCarClip">
                  <path d="M 12,210 C 20,75 180,18 420,42 C 540,54 620,78 680,100 L 680,415 C 540,445 340,478 165,455 C 48,440 2,355 12,210 Z" />
                </clipPath>
              </defs>

              {/* White sweeping border along the bottom curve only */}
              <path
                d="M 12,210 C 2,355 48,440 165,455 C 340,478 540,445 680,415"
                fill="none"
                stroke="#ffffff"
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Car Image clipped to the organic swoosh shape */}
              <image
                href={loginCarImage}
                x="0"
                y="0"
                width="680"
                height="500"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#autoCareCarClip)"
              />
            </svg>
          </div>

          {/* Right Floating White Login Card */}
          <div className="relative z-10 w-full max-w-[460px] lg:max-w-[440px] xl:max-w-[480px] lg:mr-4 xl:mr-14 lg:min-h-[520px] bg-white rounded-[20px] shadow-2xl px-7 pt-9 pb-11 sm:px-10 sm:pt-11 sm:pb-12">
            {/* Header */}
            <div className="mb-7">
              <h1 className="text-2xl sm:text-3xl font-bold text-black mb-1.5">
                Welcome Back!
              </h1>
              <p className="text-xs sm:text-sm text-slate-800">
                Manage your service system seamlessly
              </p>
            </div>

            {/* Error Message Display */}
            {formState.error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium text-center">
                {formState.error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4" noValidate>
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm sm:text-base font-medium text-slate-900 mb-1.5"
                >
                  Email
                </label>
                <div className="rounded-lg bg-gradient-to-r from-[#506ca8] via-[#a3a6a0] to-[#f8e478] shadow-sm focus-within:ring-2 focus-within:ring-[#1d3a82]/30">
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="Enter your email"
                    disabled={formState.isLoading}
                    className="w-full bg-transparent py-3 px-4 text-xs sm:text-sm text-white placeholder-white/75 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm sm:text-base font-medium text-slate-900 mb-1.5"
                >
                  Password
                </label>
                <div className="relative flex items-center rounded-lg bg-gradient-to-r from-[#506ca8] via-[#a3a6a0] to-[#f8e478] shadow-sm focus-within:ring-2 focus-within:ring-[#1d3a82]/30">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={formState.password}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, password: e.target.value }))
                    }
                    placeholder="Enter your Password"
                    disabled={formState.isLoading}
                    className="w-full bg-transparent py-3 pl-4 pr-11 text-xs sm:text-sm text-white placeholder-white/75 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={formState.isLoading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 text-slate-900 hover:text-slate-700 transition-colors disabled:opacity-50"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formState.rememberMe}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, rememberMe: e.target.checked }))
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1d3a82] focus:ring-[#1d3a82]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="text-slate-400 hover:text-[#1d3a82] transition-colors"
                  onClick={() => navigate("/forgot-password")}
                >
                  Forgot Password?
                </button>
              </div>

              {/* Sign In Button */}
              <div className="pt-3 flex justify-center">
                <button
                  type="submit"
                  disabled={formState.isLoading}
                  className="w-1/2 min-w-[165px] bg-[#1f3c88] hover:bg-[#172f6e] text-white font-semibold text-base py-2.5 rounded-xl shadow-md transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {formState.isLoading ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Signing In...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </div>

              {/* OR Divider */}
              <div className="flex items-center justify-center gap-3 py-1.5">
                <div className="h-px w-20 bg-slate-400" />
                <span className="text-[11px] font-medium text-slate-400 uppercase">
                  OR
                </span>
                <div className="h-px w-20 bg-slate-400" />
              </div>

              {/* Social Sign-In Buttons */}
              <div className="flex items-center justify-center gap-4 pt-0.5">
                <button
                  type="button"
                  disabled={formState.isLoading}
                  className="flex-1 max-w-[160px] flex items-center justify-center gap-2 bg-[#1f3c88] hover:bg-[#172f6e] text-white text-xs sm:text-sm font-medium py-2 px-4 rounded-full shadow-sm transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  disabled={formState.isLoading}
                  className="flex-1 max-w-[160px] flex items-center justify-center gap-2 bg-[#1f3c88] hover:bg-[#172f6e] text-white text-xs sm:text-sm font-medium py-2 px-4 rounded-full shadow-sm transition-colors disabled:opacity-50"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="12" fill="#1877F2" />
                    <path
                      fill="#ffffff"
                      d="M13.6 19v-6.2h2.1l.3-2.4h-2.4V8.8c0-.7.2-1.2 1.2-1.2h1.3V5.5c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.7H8.9v2.4H11V19h2.6z"
                    />
                  </svg>
                  <span>Facebook</span>
                </button>
              </div>

              {/* Bottom Sign Up Prompt */}
              <div className="text-center pt-3 text-xs text-slate-400">
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  className="font-semibold text-slate-900 hover:underline"
                  onClick={() => navigate("/register")}
                >
                  Sign Up
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}