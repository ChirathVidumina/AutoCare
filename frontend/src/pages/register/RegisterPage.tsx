import { useState } from "react";
import { useNavigate } from "react-router-dom";
import registerMechanicImage from "../../assets/images/register-mechanic.jpg";
import useDocumentTitle from "../../hooks/useDocumentTitle";

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  agreed?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SL_MOBILE_REGEX = /^\+947\d{8}$/;
const NAME_REGEX = /^[A-Za-z'-]{2,50}$/;

export default function RegisterPage() {
  useDocumentTitle("Create account");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+94");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const preventSpaceKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " ") {
      e.preventDefault();
    }
  };

  const handleFirstNameChange = (value: string) => {
    setFirstName(value.replace(/\s+/g, ""));
    clearFieldError("firstName");
  };

  const handleLastNameChange = (value: string) => {
    setLastName(value.replace(/\s+/g, ""));
    clearFieldError("lastName");
  };

  const handleEmailChange = (value: string) => {
    setEmail(value.replace(/\s+/g, ""));
    clearFieldError("email");
  };

  const handlePhoneChange = (rawValue: string) => {
    // Strip everything except digits
    let digits = rawValue.replace(/\D/g, "");

    // Remove leading Sri Lanka country code (94) or local leading 0
    if (digits.startsWith("94")) {
      digits = digits.slice(2);
    } else if (digits.startsWith("0")) {
      digits = digits.slice(1);
    }

    // Keep at most 9 local digits after +94
    digits = digits.slice(0, 9);
    setPhone(`+94${digits}`);
    clearFieldError("phone");
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      return;
    }
    // Prevent deleting the +94 prefix
    const input = e.currentTarget;
    if (
      (e.key === "Backspace" && (input.selectionStart ?? 0) <= 3 && input.selectionStart === input.selectionEnd) ||
      (e.key === "Delete" && (input.selectionStart ?? 0) < 3)
    ) {
      e.preventDefault();
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value.replace(/\s+/g, ""));
    clearFieldError("password");
    if (confirmPassword) clearFieldError("confirmPassword");
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value.replace(/\s+/g, ""));
    clearFieldError("confirmPassword");
  };

  const validateForm = (): FieldErrors => {
    const errors: FieldErrors = {};

    // First Name
    if (!firstName) {
      errors.firstName = "First name is required.";
    } else if (/\s/.test(firstName)) {
      errors.firstName = "Spaces are not allowed in first name.";
    } else if (!NAME_REGEX.test(firstName)) {
      errors.firstName = "Use 2–50 letters only (no spaces or numbers).";
    }

    // Last Name
    if (!lastName) {
      errors.lastName = "Last name is required.";
    } else if (/\s/.test(lastName)) {
      errors.lastName = "Spaces are not allowed in last name.";
    } else if (!NAME_REGEX.test(lastName)) {
      errors.lastName = "Use 2–50 letters only (no spaces or numbers).";
    }

    // Email
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      errors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.email = "Enter a valid email address (e.g. name@example.com).";
    }

    // Mobile Number (+947XXXXXXXX)
    if (phone === "+94") {
      errors.phone = "Mobile number is required.";
    } else if (!SL_MOBILE_REGEX.test(phone)) {
      errors.phone = "Enter a valid Sri Lankan mobile number (e.g. +94771234567).";
    }

    // Password
    if (!password) {
      errors.password = "Password is required.";
    } else if (/\s/.test(password)) {
      errors.password = "Password cannot contain spaces.";
    } else if (password.length < 8 || password.length > 72) {
      errors.password = "Password must be between 8 and 72 characters.";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      errors.password =
        "Include at least 1 uppercase letter, 1 lowercase letter, and 1 number.";
    }

    // Confirm Password
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    // Terms
    if (!agreed) {
      errors.agreed =
        "You must agree to the Terms of Service and Privacy Policy.";
    }

    return errors;
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const errors = validateForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setError("Please fix the highlighted fields before continuing.");
      return;
    }

    setIsLoading(true);

    // Mock API Request (1.5 seconds delay)
    setTimeout(() => {
      // Mock Success State -> Redirect to Login
      navigate("/login");
    }, 1500);
  };

  const getFieldWrapperClass = (hasError?: string) =>
    `rounded-lg bg-gradient-to-r from-[#4d69a6] via-[#a3a6a0] to-[#f8df6e] shadow-sm focus-within:ring-2 ${
      hasError
        ? "ring-2 ring-red-500 focus-within:ring-red-500"
        : "focus-within:ring-[#1d3a82]/30"
    }`;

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
      <main className="flex-1 flex items-center justify-center px-4 py-6 lg:px-10 lg:py-8">
        <div className="relative w-full max-w-[1260px] flex items-center justify-center">
          {/* Left Floating White Signup Card */}
          <div className="relative z-10 w-full max-w-[490px] lg:w-[460px] xl:w-[505px] lg:shrink-0 bg-white rounded-[20px] shadow-2xl px-7 py-8 sm:px-11 sm:py-10">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-2xl sm:text-[28px] font-bold text-black mb-1">
                Create Account
              </h1>
              <p className="text-xs sm:text-sm text-slate-800">
                Manage your service system seamlessly
              </p>
            </div>

            {/* Error Message Display */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-600 font-medium text-center">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
              {/* First Name & Last Name Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-slate-900 mb-1"
                  >
                    First Name
                  </label>
                  <div className={getFieldWrapperClass(fieldErrors.firstName)}>
                    <input
                      id="firstName"
                      type="text"
                      autoComplete="given-name"
                      value={firstName}
                      onKeyDown={preventSpaceKey}
                      onChange={(e) => handleFirstNameChange(e.target.value)}
                      placeholder="Adheesha"
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.firstName)}
                      className="w-full bg-transparent py-2.5 px-3.5 text-xs sm:text-sm text-white placeholder-white/80 focus:outline-none rounded-lg disabled:opacity-50"
                    />
                  </div>
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-[11px] text-red-600">
                      {fieldErrors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-slate-900 mb-1"
                  >
                    Last Name
                  </label>
                  <div className={getFieldWrapperClass(fieldErrors.lastName)}>
                    <input
                      id="lastName"
                      type="text"
                      autoComplete="family-name"
                      value={lastName}
                      onKeyDown={preventSpaceKey}
                      onChange={(e) => handleLastNameChange(e.target.value)}
                      placeholder="Deshan"
                      disabled={isLoading}
                      aria-invalid={Boolean(fieldErrors.lastName)}
                      className="w-full bg-transparent py-2.5 px-3.5 text-xs sm:text-sm text-white placeholder-white/80 focus:outline-none rounded-lg disabled:opacity-50"
                    />
                  </div>
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-[11px] text-red-600">
                      {fieldErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-900 mb-1"
                >
                  Email
                </label>
                <div className={getFieldWrapperClass(fieldErrors.email)}>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onKeyDown={preventSpaceKey}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    placeholder="adheesha@gmail.com"
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full bg-transparent py-2.5 px-3.5 text-xs sm:text-sm text-white placeholder-white/75 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-slate-900 mb-1"
                >
                  Phone Number
                </label>
                <div className={getFieldWrapperClass(fieldErrors.phone)}>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={phone}
                    maxLength={12}
                    onKeyDown={handlePhoneKeyDown}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="+94771234567"
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="w-full bg-transparent py-2.5 px-3.5 text-xs sm:text-sm text-white placeholder-white/85 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-900 mb-1"
                >
                  Password
                </label>
                <div
                  className={`relative flex items-center ${getFieldWrapperClass(
                    fieldErrors.password
                  )}`}
                >
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onKeyDown={preventSpaceKey}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    placeholder="••••••••••••"
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.password)}
                    className="w-full bg-transparent py-2.5 pl-3.5 pr-11 text-xs sm:text-sm text-white placeholder-white/75 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    disabled={isLoading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 text-slate-800 hover:text-slate-950 transition-colors disabled:opacity-50"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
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
                        className="h-4 w-4"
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
                {fieldErrors.password ? (
                  <p className="mt-1 text-[11px] text-red-600">
                    {fieldErrors.password}
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-slate-400">
                    8+ chars with uppercase, lowercase, number, and no spaces.
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-slate-900 mb-1"
                >
                  Confirm Password
                </label>
                <div
                  className={`relative flex items-center ${getFieldWrapperClass(
                    fieldErrors.confirmPassword
                  )}`}
                >
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onKeyDown={preventSpaceKey}
                    onChange={(e) =>
                      handleConfirmPasswordChange(e.target.value)
                    }
                    placeholder="••••••••••••"
                    disabled={isLoading}
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    className="w-full bg-transparent py-2.5 pl-3.5 pr-11 text-xs sm:text-sm text-white placeholder-white/75 focus:outline-none rounded-lg disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    disabled={isLoading}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3.5 text-slate-800 hover:text-slate-950 transition-colors disabled:opacity-50"
                  >
                    {showConfirmPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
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
                        className="h-4 w-4"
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
                {fieldErrors.confirmPassword && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Terms and Conditions */}
              <div>
                <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-600 pt-1">
                  <input
                    id="agreeTerms"
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => {
                      setAgreed(e.target.checked);
                      clearFieldError("agreed");
                    }}
                    disabled={isLoading}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#1d3a82] focus:ring-[#1d3a82]"
                  />
                  <label
                    htmlFor="agreeTerms"
                    className="cursor-pointer select-none"
                  >
                    I agree to the{" "}
                    <span className="font-medium text-slate-700 hover:underline">
                      Terms of Service
                    </span>{" "}
                    and{" "}
                    <span className="font-medium text-slate-700 hover:underline">
                      Privacy Policy
                    </span>
                  </label>
                </div>
                {fieldErrors.agreed && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {fieldErrors.agreed}
                  </p>
                )}
              </div>

              {/* Create Account Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#1f3c88] hover:bg-[#172f6e] text-white font-semibold text-base py-2.5 sm:py-3 rounded-xl shadow-md transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
                >
                  {isLoading ? (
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
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </div>

              {/* OR Divider */}
              <div className="flex items-center justify-center gap-3 py-1">
                <div className="h-px w-20 bg-slate-400" />
                <span className="text-[11px] font-medium text-slate-400 uppercase">
                  OR
                </span>
                <div className="h-px w-20 bg-slate-400" />
              </div>

              {/* Social Sign-In Buttons */}
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={isLoading}
                  className="flex-1 max-w-[165px] flex items-center justify-center gap-2 bg-[#1f3c88] hover:bg-[#172f6e] text-white text-xs sm:text-sm font-medium py-2 px-4 rounded-full shadow-sm transition-colors disabled:opacity-50"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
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
                  disabled={isLoading}
                  className="flex-1 max-w-[165px] flex items-center justify-center gap-2 bg-[#1f3c88] hover:bg-[#172f6e] text-white text-xs sm:text-sm font-medium py-2 px-4 rounded-full shadow-sm transition-colors disabled:opacity-50"
                >
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="12" fill="#1877F2" />
                    <path
                      fill="#ffffff"
                      d="M13.6 19v-6.2h2.1l.3-2.4h-2.4V8.8c0-.7.2-1.2 1.2-1.2h1.3V5.5c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.7H8.9v2.4H11V19h2.6z"
                    />
                  </svg>
                  <span>Facebook</span>
                </button>
              </div>

              {/* Sign In Prompt */}
              <div className="text-center pt-2 text-xs text-slate-400">
                Already have an account ?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="font-semibold text-slate-900 hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          </div>

          {/* Right Curved Mechanic Showcase (tucks behind the white signup card) */}
          <div
            className="hidden lg:block relative z-0 flex-1 max-w-[680px] -ml-12 xl:-ml-14 translate-y-6 pointer-events-none select-none"
            aria-hidden="true"
          >
            <svg
              viewBox="-40 0 650 580"
              className="w-full h-auto overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)]"
            >
              <defs>
                <clipPath id="autoCareMechanicClip">
                  <path d="M -40,220 C 40,95 160,18 300,20 C 430,22 545,58 575,92 C 590,110 585,155 572,225 C 555,320 538,425 510,488 C 492,528 468,545 435,542 C 350,535 305,430 225,430 C 140,430 55,470 -40,510 Z" />
                </clipPath>
              </defs>

              {/* Sweeping white border along the bottom S-curve wave */}
              <path
                d="M -40,510 C 55,470 140,430 225,430 C 305,430 350,535 435,542 C 468,545 492,528 510,488 C 520,466 528,439 536,409"
                fill="none"
                stroke="#ffffff"
                strokeWidth="16"
                strokeLinecap="round"
              />

              {/* Mechanic Image clipped to the organic wave shape */}
              <image
                href={registerMechanicImage}
                x="-40"
                y="0"
                width="640"
                height="560"
                preserveAspectRatio="xMidYMid slice"
                clipPath="url(#autoCareMechanicClip)"
              />
            </svg>
          </div>
        </div>
      </main>
    </div>
  );
}