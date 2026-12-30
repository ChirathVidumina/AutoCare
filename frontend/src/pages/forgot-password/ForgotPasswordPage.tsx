import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { hasMinLength, hasSymbolOrNumber, noEmailMatch } from "../../utils/validation";
import forgotPasswordImage from "../../assets/images/forgot-password.png";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const RESEND_SECONDS = 25;

const EMAIL_REGEX =
  /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

function validateEmail(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "Please enter your email address.";
  }
  const [localPart] = trimmed.split("@");
  if (trimmed.length > 254 || (localPart && localPart.length > 64) || !EMAIL_REGEX.test(trimmed)) {
    return "Please enter a valid email address (e.g., name@example.com).";
  }
  return "";
}

export default function ForgotPasswordPage() {
  useDocumentTitle("Reset password");

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);
  const [resendMessage, setResendMessage] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const stepTimeoutRef = useRef<number | null>(null);

  const isMinLength = hasMinLength(newPassword);
  const isSymbolOrNumber = hasSymbolOrNumber(newPassword);
  const isNoEmailMatch = Boolean(newPassword) && noEmailMatch(newPassword, email);
  const hasNoSpaces = Boolean(newPassword) && !/\s/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword;
  const showMismatchError = confirmPassword.length > 0 && !passwordsMatch;
  const isPasswordStepValid =
    Boolean(newPassword) &&
    passwordsMatch &&
    isMinLength &&
    isSymbolOrNumber &&
    isNoEmailMatch &&
    hasNoSpaces;

  // Clean up any pending simulated request timer on unmount
  useEffect(() => {
    return () => {
      if (stepTimeoutRef.current !== null) {
        window.clearTimeout(stepTimeoutRef.current);
      }
    };
  }, []);

  // Countdown timer for "00:25 · Resend code" on Step 2
  const isCountingDown = step === 2 && resendSeconds > 0;
  useEffect(() => {
    if (!isCountingDown) return;

    const intervalId = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCountingDown]);

  const formattedTimer = `00:${String(resendSeconds).padStart(2, "0")}`;

  const preventSpaceKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === " ") {
      e.preventDefault();
    }
  };

  const handleNewPasswordChange = (value: string) => {
    setNewPassword(value.replace(/\s+/g, ""));
  };

  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value.replace(/\s+/g, ""));
  };

  const handleBack = () => {
    if (stepTimeoutRef.current !== null) {
      window.clearTimeout(stepTimeoutRef.current);
      stepTimeoutRef.current = null;
      setIsLoading(false);
    }

    if (step === 1 || step === 4) {
      navigate("/login");
      return;
    }

    setStep((prev) => prev - 1);
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (emailTouched || emailError) {
      setEmailError(validateEmail(value));
    }
  };

  const handleEmailBlur = () => {
    if (!email.trim() && !emailTouched) return;
    setEmailTouched(true);
    setEmailError(validateEmail(email));
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (step === 1) {
      setEmailTouched(true);
      const trimmedEmail = email.trim();
      const validationError = validateEmail(trimmedEmail);
      if (validationError) {
        setEmailError(validationError);
        emailInputRef.current?.focus();
        return;
      }
      setEmail(trimmedEmail);
      setEmailError("");
    }

    if (step === 2 && otp.join("").length < 4) {
      setOtpError("Please enter the 4-digit verification code.");
      return;
    }

    if (step === 3 && !isPasswordStepValid) {
      return;
    }

    setIsLoading(true);
    const currentStep = step;

    stepTimeoutRef.current = window.setTimeout(() => {
      stepTimeoutRef.current = null;
      setIsLoading(false);

      if (currentStep === 1) {
        setOtp(["", "", "", ""]);
        setOtpError("");
        setResendMessage("");
        setResendSeconds(RESEND_SECONDS);
      }

      setStep((prev) => prev + 1);
    }, 1000);
  };

  const handleOtpChange = (index: number, rawValue: string) => {
    const digit = rawValue.replace(/\D/g, "").slice(-1);

    const updatedOtp = [...otp];
    updatedOtp[index] = digit;
    setOtp(updatedOtp);

    if (otpError) setOtpError("");
    if (resendMessage) setResendMessage("");

    if (digit && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedDigits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (!pastedDigits) return;

    const updatedOtp = ["", "", "", ""];
    pastedDigits.split("").forEach((digit, idx) => {
      updatedOtp[idx] = digit;
    });
    setOtp(updatedOtp);

    if (otpError) setOtpError("");
    if (resendMessage) setResendMessage("");

    const focusIndex = Math.min(pastedDigits.length, 3);
    otpRefs.current[focusIndex]?.focus();
  };

  const handleResendCode = () => {
    if (resendSeconds > 0 || isLoading) return;

    setOtp(["", "", "", ""]);
    setOtpError("");
    setResendSeconds(RESEND_SECONDS);
    setResendMessage("A new verification code has been sent.");
    otpRefs.current[0]?.focus();
  };

  const renderEyeIcon = (isVisible: boolean) =>
    isVisible ? (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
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
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
        />
      </svg>
    );

  const renderRuleRow = (label: string, met: boolean) => (
    <div className="flex items-center gap-2.5 text-xs">
      <span
        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
          met
            ? "border-[#1f3c88] bg-blue-50 text-[#2ba3ff]"
            : "border-slate-300 bg-white text-slate-300"
        }`}
        aria-hidden="true"
      >
        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </span>
      <span className={met ? "text-slate-900 font-medium" : "text-slate-600"}>{label}</span>
    </div>
  );

  const renderSpinner = () => (
    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );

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
        <div className="w-full max-w-[520px] bg-white rounded-[20px] shadow-2xl overflow-hidden min-h-[600px] flex flex-col relative">
          {/* Card Header (back arrow shown on all 4 steps; title hidden on Step 4) */}
          <div className="px-5 pt-5 pb-2 sm:px-6 sm:pt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleBack}
              aria-label={step === 1 || step === 4 ? "Back to login" : "Go back"}
              className="p-1.5 -ml-1.5 hover:bg-slate-100 rounded-full transition-colors text-slate-900"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            {step < 4 && (
              <h1 className="text-sm sm:text-base font-medium text-slate-900">
                {step === 3 ? "New Password" : "Forgot Password"}
              </h1>
            )}
          </div>

          <div className="flex-1 px-6 sm:px-10 pt-2 pb-10 flex flex-col">
            {/* Step 1: Enter Email */}
            {step === 1 && (
              <div className="flex-1 flex flex-col items-center justify-start pt-2 pb-12 sm:pb-16">
                <div className="w-64 h-52 sm:w-[290px] sm:h-[235px] flex items-center justify-center mb-6 sm:mb-8">
                  <img
                    src={forgotPasswordImage}
                    alt="Forgot Password"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="w-full max-w-[330px]">
                  <p className="text-xs sm:text-[13px] text-slate-800 mb-4">
                    Enter your email address to receive a verification code
                  </p>

                  <form onSubmit={handleNextStep} className="space-y-5" noValidate>
                    <div>
                      <label htmlFor="reset-email" className="sr-only">
                        Email address
                      </label>
                      <input
                        ref={emailInputRef}
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => handleEmailChange(e.target.value)}
                        onBlur={handleEmailBlur}
                        placeholder="E-mail address"
                        disabled={isLoading}
                        aria-invalid={Boolean(emailError)}
                        aria-describedby={emailError ? "reset-email-error" : undefined}
                        className={`w-full rounded-lg border-[1.5px] bg-white py-2.5 px-3.5 text-xs sm:text-sm text-slate-900 placeholder-slate-500 transition-all focus:outline-none focus:ring-2 disabled:opacity-50 ${
                          emailError
                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                            : "border-[#1f3c88] focus:border-[#1f3c88] focus:ring-[#1f3c88]/25"
                        }`}
                      />
                      {emailError && (
                        <p id="reset-email-error" role="alert" className="mt-1.5 text-xs text-red-600 font-medium">
                          {emailError}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-[#1f3c88] hover:bg-[#172f6e] text-white font-medium text-xs sm:text-sm py-2.5 rounded-lg shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          {renderSpinner()}
                          Sending...
                        </>
                      ) : (
                        "Confirm E-mail"
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Step 2: Verify Code */}
            {step === 2 && (
              <div className="flex-1 flex flex-col items-center justify-start pt-2 pb-10">
                <div className="w-64 h-52 sm:w-[290px] sm:h-[235px] flex items-center justify-center mb-5 sm:mb-6">
                  <img
                    src={forgotPasswordImage}
                    alt="Forgot Password"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="text-center mb-6">
                  <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mb-1.5">
                    Verify E-mail Address
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-700">
                    Verification code sent to{" "}
                    <span className="font-medium text-slate-900">{email || "your email"}</span>
                  </p>
                </div>

                <form onSubmit={handleNextStep} className="w-full max-w-[290px] space-y-5" noValidate>
                  <div>
                    <div className="flex items-center justify-center gap-3.5">
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            otpRefs.current[index] = el;
                          }}
                          id={`otp-${index}`}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          maxLength={1}
                          value={digit}
                          placeholder="_"
                          aria-label={`Verification code digit ${index + 1}`}
                          disabled={isLoading}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          onPaste={handleOtpPaste}
                          className={`w-10 h-10 sm:w-11 sm:h-11 text-center text-base sm:text-lg font-semibold text-slate-900 placeholder-slate-500 border-[1.5px] rounded-lg bg-white focus:outline-none focus:ring-2 transition-all disabled:opacity-50 ${
                            otpError
                              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                              : "border-[#1f3c88] focus:border-[#1f3c88] focus:ring-[#1f3c88]/25"
                          }`}
                        />
                      ))}
                    </div>

                    {otpError && (
                      <p role="alert" className="mt-2 text-center text-xs text-red-600 font-medium">
                        {otpError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || otp.join("").length < 4}
                    className="w-full bg-[#1f3c88] hover:bg-[#172f6e] text-white font-medium text-xs sm:text-sm py-2.5 rounded-lg shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        {renderSpinner()}
                        Verifying...
                      </>
                    ) : (
                      "Confirm code"
                    )}
                  </button>

                  <div className="pl-2 text-xs text-slate-600">
                    <span className="tabular-nums">{formattedTimer}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resendSeconds > 0 || isLoading}
                      className={`font-medium transition-colors ${
                        resendSeconds > 0 || isLoading
                          ? "text-slate-500 cursor-default"
                          : "text-[#1f3c88] hover:underline cursor-pointer"
                      }`}
                    >
                      Resend code
                    </button>
                  </div>

                  {resendMessage && (
                    <p role="status" className="pl-2 text-xs text-green-600 font-medium">
                      {resendMessage}
                    </p>
                  )}
                </form>
              </div>
            )}

            {/* Step 3: Create New Password */}
            {step === 3 && (
              <div className="flex-1 flex flex-col w-full max-w-[330px] mx-auto pt-4 sm:pt-6 pb-8">
                <div className="mb-7">
                  <h2 className="text-base sm:text-lg font-medium text-slate-900 mb-1.5">
                    Create Your New Password
                  </h2>
                  <p className="text-xs text-slate-600">
                    Your new password must be different from previous passwords
                  </p>
                </div>

                <form onSubmit={handleNextStep} className="space-y-4" noValidate>
                  <div>
                    <label htmlFor="new-password" className="block text-xs font-medium text-slate-800 mb-1.5">
                      Password
                    </label>
                    <div className="border-[1.5px] border-[#1f3c88] rounded-lg bg-white focus-within:ring-2 focus-within:ring-[#1f3c88]/25 flex items-center transition-all">
                      <input
                        id="new-password"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={newPassword}
                        onKeyDown={preventSpaceKey}
                        onChange={(e) => handleNewPasswordChange(e.target.value)}
                        placeholder="••••••••"
                        disabled={isLoading}
                        className="w-full bg-transparent py-2.5 px-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                        className="pr-3.5 text-[#1f3c88] hover:text-[#172f6e] transition-colors focus:outline-none"
                      >
                        {renderEyeIcon(showNewPassword)}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm-new-password" className="block text-xs font-medium text-slate-800 mb-1.5">
                      Confirm Password
                    </label>
                    <div
                      className={`border-[1.5px] rounded-lg bg-white flex items-center transition-all focus-within:ring-2 ${
                        showMismatchError
                          ? "border-red-500 focus-within:ring-red-500/20"
                          : "border-[#1f3c88] focus-within:ring-[#1f3c88]/25"
                      }`}
                    >
                      <input
                        id="confirm-new-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onKeyDown={preventSpaceKey}
                        onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                        placeholder="password"
                        disabled={isLoading}
                        aria-invalid={showMismatchError}
                        className="w-full bg-transparent py-2.5 px-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        className="pr-3.5 text-[#1f3c88] hover:text-[#172f6e] transition-colors focus:outline-none"
                      >
                        {renderEyeIcon(showConfirmPassword)}
                      </button>
                    </div>
                    {showMismatchError && (
                      <p role="alert" className="mt-1.5 text-xs text-red-600 font-medium">
                        Passwords do not match.
                      </p>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-2 pb-4">
                    {renderRuleRow("Must not contain your email", isNoEmailMatch)}
                    {renderRuleRow("At least 8 characters", isMinLength)}
                    {renderRuleRow("Contains a symbol or a number", isSymbolOrNumber)}
                    {renderRuleRow("Must not contain spaces", hasNoSpaces)}
                  </div>

                  <div className="pt-2 flex justify-center">
                    <button
                      type="submit"
                      disabled={isLoading || !isPasswordStepValid}
                      className="w-full max-w-[260px] bg-[#1f3c88] hover:bg-[#172f6e] text-white font-medium text-xs sm:text-sm py-2.5 rounded-lg shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          {renderSpinner()}
                          Updating...
                        </>
                      ) : (
                        "Confirm Password"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Step 4: Password Changed */}
            {step === 4 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center w-full max-w-[330px] mx-auto pb-20 sm:pb-24">
                <div className="w-24 h-24 sm:w-[104px] sm:h-[104px] bg-[#1f3c88] rounded-full flex items-center justify-center mb-7">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#1696f5] rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                <h2 className="text-lg sm:text-xl font-semibold text-slate-900 mb-2">
                  Password Changed
                </h2>
                <p className="text-xs sm:text-[13px] text-slate-600 mb-9">
                  Your password has been changed successfully
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="w-full max-w-[260px] bg-[#1f3c88] hover:bg-[#172f6e] text-white font-medium text-xs sm:text-sm py-2.5 rounded-lg shadow-sm transition-colors"
                >
                  Get Started
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}