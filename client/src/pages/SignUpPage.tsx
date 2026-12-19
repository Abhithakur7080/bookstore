import { useEffect, useState } from "react";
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
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegisterMutation } from "@/services/auth.service";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useMeQuery } from "@/services/user.service";
import { registerBG } from "@/assets";
import { cn } from "@/lib/utils";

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

type SignupFormData = z.infer<typeof signupSchema>;

const SignupPage = () => {
  const [registerUser, { isLoading }] = useRegisterMutation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { refetch } = useMeQuery();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const from = (location.state as { from?: Location })?.from?.pathname || "/";

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [authLoading, isAuthenticated, from, navigate]);

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const passwordVal = form.watch("password") || "";
  const checks = [
    { label: "6+ characters", pass: passwordVal.length >= 6 },
    { label: "Uppercase & lowercase", pass: /[A-Z]/.test(passwordVal) && /[a-z]/.test(passwordVal) },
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
      const redirectTo = localStorage.getItem("redirectAfterLogin") || "/";
      localStorage.removeItem("redirectAfterLogin");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error.data?.message || "Could not create account");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-24 pb-12 bg-brand-paper flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_24px_60px_-24px_rgba(11,43,75,0.2)]">
        {/* Left Visual Panel */}
        <div className="relative hidden lg:flex flex-col justify-end p-10 min-h-[600px] bg-brand-navy overflow-hidden">
          <img
            src={registerBG}
            alt="Circular library bookshelves"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/65 to-brand-navy/25" />
          <div className="relative z-10 space-y-3 text-white">
            <p className="font-serif-display text-2xl leading-snug font-medium">
              “Today a reader, tomorrow a leader.”
            </p>
            <p className="text-xs font-medium uppercase tracking-widest text-amber-300">
              Margaret Fuller
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="w-full max-w-sm mx-auto space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-serif-display text-3xl font-semibold text-brand-navy">
                Create your account
              </h1>
              <p className="text-sm text-slate-600">
                Join 50,000+ readers enjoying seamless ordering and curated picks.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Full Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Priya Sharma"
                          autoComplete="name"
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
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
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
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          autoComplete="tel"
                          placeholder="+91 98765 43210"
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
                      <FormLabel className="text-sm font-medium text-slate-700">
                        Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="Create a strong password"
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
                      {passwordVal.length > 0 && (
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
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
                  className="w-full h-11 mt-1 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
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

            <p className="text-sm text-center text-slate-600 pt-2 border-t border-slate-100">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-brand-navy font-semibold hover:text-brand-amber transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
