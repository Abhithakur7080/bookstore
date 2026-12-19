import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Check, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import {
  useLoginMutation,
  useRegisterMutation,
} from "@/services/auth.service";
import { useMeQuery } from "@/services/user.service";
import { loginBG, registerBG } from "@/assets";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
import type { AuthModalMode } from "./AuthModalContext";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

const signupSchema = z.object({
  fullName: z.string().trim().min(2, { message: "Full name is required" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  phone: z
    .string()
    .trim()
    .min(10, { message: "Phone number must be at least 10 digits" }),
  password: z
    .string()
    .min(6, { message: "At least 6 characters" })
    .regex(/[A-Z]/, { message: "One uppercase letter required" })
    .regex(/[a-z]/, { message: "One lowercase letter required" })
    .regex(/[0-9]/, { message: "One number required" })
    .regex(/[^A-Za-z0-9]/, { message: "One special character required" }),
});

type LoginFormData = z.infer<typeof loginSchema>;
type SignupFormData = z.infer<typeof signupSchema>;

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: AuthModalMode;
  onModeChange: (mode: AuthModalMode) => void;
}

const LoginForm = ({
  onSuccess,
  onSwitchToSignup,
}: {
  onSuccess: () => void;
  onSwitchToSignup: () => void;
}) => {
  const [login, { isLoading }] = useLoginMutation();
  const { refetch } = useMeQuery();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormData) => {
    try {
      const res = await login(values).unwrap();
      await refetch();
      toast.success(res.message || "Welcome back!");
      form.reset();
      onSuccess();
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <DialogTitle className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
          Welcome back
        </DialogTitle>
        <DialogDescription className="text-sm text-slate-600">
          Sign in to access your orders, saved cart, and preferences.
        </DialogDescription>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-700">
                  Email Address
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="h-10"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-700">
                  Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="h-10 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full h-11 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </Form>

      <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
        <span>Encrypted JWT authentication</span>
      </div>

      <p className="text-xs text-center text-slate-600 pt-3 border-t border-slate-100">
        New to Book Store?{" "}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="text-brand-navy font-semibold hover:text-brand-amber cursor-pointer transition-colors"
        >
          Create an account
        </button>
      </p>
    </div>
  );
};

const SignupForm = ({
  onSuccess,
  onSwitchToLogin,
}: {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}) => {
  const [registerUser, { isLoading }] = useRegisterMutation();
  const { refetch } = useMeQuery();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: "", email: "", phone: "", password: "" },
  });

  const passwordVal = form.watch("password") || "";
  const checks = [
    { label: "6+ characters", pass: passwordVal.length >= 6 },
    {
      label: "Upper & lowercase",
      pass: /[A-Z]/.test(passwordVal) && /[a-z]/.test(passwordVal),
    },
    { label: "Number", pass: /[0-9]/.test(passwordVal) },
    { label: "Special symbol", pass: /[^A-Za-z0-9]/.test(passwordVal) },
  ];

  const onSubmit = async (values: SignupFormData) => {
    try {
      const res = await registerUser(values).unwrap();
      toast.success(
        res.message || "Account created! Please verify your email."
      );
      await refetch();
      form.reset();
      onSuccess();
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error.data?.message || "Could not create account");
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <DialogTitle className="font-serif-display text-2xl sm:text-3xl font-semibold text-brand-navy">
          Create your account
        </DialogTitle>
        <DialogDescription className="text-sm text-slate-600">
          Join 50,000+ readers for seamless checkout and curated picks.
        </DialogDescription>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-700">
                  Full Name
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g., Priya Sharma"
                    autoComplete="name"
                    className="h-9"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-slate-700">
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="h-9"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-medium text-slate-700">
                    Phone
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      autoComplete="tel"
                      placeholder="9876543210"
                      className="h-9"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-medium text-slate-700">
                  Password
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Create a strong password"
                      className="h-9 pr-10"
                      {...field}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                {passwordVal.length > 0 && (
                  <div className="grid grid-cols-2 gap-1 pt-1">
                    {checks.map((c) => (
                      <span
                        key={c.label}
                        className={cn(
                          "inline-flex items-center gap-1 text-[11px]",
                          c.pass ? "text-emerald-700" : "text-slate-400"
                        )}
                      >
                        <Check className="w-3 h-3" />
                        {c.label}
                      </span>
                    ))}
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            size="lg"
            className="w-full h-10 mt-1 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </Button>
        </form>
      </Form>

      <p className="text-xs text-center text-slate-600 pt-2.5 border-t border-slate-100">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-brand-navy font-semibold hover:text-brand-amber cursor-pointer transition-colors"
        >
          Sign in
        </button>
      </p>
    </div>
  );
};

const AuthModal = ({
  open,
  onOpenChange,
  mode,
  onModeChange,
}: AuthModalProps) => {
  const isLogin = mode === "login";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[calc(100%-2rem)] p-0 gap-0 overflow-hidden rounded-2xl border-slate-200/80 shadow-2xl bg-white">
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
          {/* Left Full-Bleed Editorial Cover Panel */}
          <div className="relative hidden md:flex md:col-span-5 flex-col justify-end p-8 bg-brand-navy overflow-hidden">
            <img
              key={mode}
              src={isLogin ? loginBG : registerBG}
              alt="Library bookshelves"
              className="absolute inset-0 w-full h-full object-cover animate-fade-in"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/65 to-brand-navy/25" />
            <div className="relative z-10 space-y-2.5 text-white">
              <p className="font-serif-display text-xl leading-snug font-medium">
                {isLogin
                  ? "“A reader lives a thousand lives before he dies. The man who never reads lives only one.”"
                  : "“Today a reader, tomorrow a leader.”"}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-300">
                {isLogin ? "George R.R. Martin" : "Margaret Fuller"}
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-center max-h-[90vh] overflow-y-auto">
            {/* Segmented Mode Switcher */}
            <div className="inline-grid grid-cols-2 p-1 rounded-lg bg-slate-100 border border-slate-200/80 mb-6 w-full max-w-[260px]">
              <button
                type="button"
                onClick={() => onModeChange("login")}
                className={cn(
                  "py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer",
                  isLogin
                    ? "bg-white text-brand-navy shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onModeChange("signup")}
                className={cn(
                  "py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer",
                  !isLogin
                    ? "bg-white text-brand-navy shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                Create Account
              </button>
            </div>

            {isLogin ? (
              <LoginForm
                onSuccess={() => onOpenChange(false)}
                onSwitchToSignup={() => onModeChange("signup")}
              />
            ) : (
              <SignupForm
                onSuccess={() => onOpenChange(false)}
                onSwitchToLogin={() => onModeChange("login")}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
