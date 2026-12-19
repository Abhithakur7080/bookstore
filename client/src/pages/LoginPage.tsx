import { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoginMutation } from "@/services/auth.service";
import { Link, useNavigate } from "react-router-dom";
import { useMeQuery } from "@/services/user.service";
import { useAuth } from "@/hooks/useAuth";
import { loginBG } from "@/assets";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const [login, { isLoading }] = useLoginMutation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { refetch } = useMeQuery();
  const [showPassword, setShowPassword] = useState(false);

  const from = localStorage.getItem("redirectAfterLogin") || "/";

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      localStorage.removeItem("redirectAfterLogin");
      navigate(from, { replace: true });
    }
  }, [authLoading, isAuthenticated, from, navigate]);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormData) => {
    try {
      const res = await login(values).unwrap();
      await refetch();
      toast.success(res.message || "Welcome back!");
      const target = localStorage.getItem("redirectAfterLogin") || "/";
      localStorage.removeItem("redirectAfterLogin");
      navigate(target, { replace: true });
    } catch (err) {
      const error = err as { data?: { message?: string } };
      toast.error(error.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-24 pb-12 bg-brand-paper flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_24px_60px_-24px_rgba(11,43,75,0.2)]">
        {/* Left Visual Editorial Panel */}
        <div className="relative hidden lg:flex flex-col justify-end p-10 min-h-[540px] bg-brand-navy overflow-hidden">
          <img
            src={loginBG}
            alt="Historic wooden library interior"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/65 to-brand-navy/25" />
          <div className="relative z-10 space-y-3 text-white">
            <p className="font-serif-display text-2xl leading-snug font-medium">
              “A reader lives a thousand lives before he dies. The man who never
              reads lives only one.”
            </p>
            <p className="text-xs font-medium uppercase tracking-widest text-amber-300">
              George R.R. Martin
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-12 flex flex-col justify-center">
          <div className="w-full max-w-sm mx-auto space-y-7">
            <div className="space-y-1.5">
              <h1 className="font-serif-display text-3xl font-semibold text-brand-navy">
                Sign in to Book Store
              </h1>
              <p className="text-sm text-slate-600">
                Access your orders, saved cart, and reading preferences.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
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
                  className="w-full h-11 mt-2 bg-brand-navy hover:bg-brand-navy-light text-white font-medium cursor-pointer"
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

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <span>Protected with encrypted JWT authentication</span>
            </div>

            <p className="text-sm text-center text-slate-600 pt-2 border-t border-slate-100">
              New to Book Store?{" "}
              <Link
                to="/signup"
                className="text-brand-navy font-semibold hover:text-brand-amber transition-colors"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
