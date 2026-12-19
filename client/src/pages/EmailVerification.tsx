import { useSearchParams, useNavigate } from "react-router-dom";
import { useVerifyEmailQuery } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";

const EmailVerifyPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const email = params.get("email") || "";
  const token = params.get("token") || "";

  const { data, isLoading, isError, isSuccess, refetch } = useVerifyEmailQuery(
    { token, email },
    { skip: !email || !token }
  );

  return (
    <div className="min-h-[80vh] pt-28 pb-16 px-4 flex items-center justify-center bg-brand-paper">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs space-y-5">
        <div className="flex justify-center">
          {isLoading ? (
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin text-brand-navy" />
            </div>
          ) : isSuccess ? (
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <XCircle className="w-7 h-7" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="font-serif-display text-2xl font-semibold text-brand-navy">
            {isLoading
              ? "Verifying your email"
              : isSuccess
              ? "Email verified"
              : "Verification failed"}
          </h1>
          <p className="text-sm text-slate-600">
            {isLoading
              ? "Just a moment while we confirm your account."
              : isSuccess
              ? data?.message || "Your email has been successfully confirmed."
              : "This verification link is invalid or may have expired."}
          </p>
        </div>

        {!isLoading && (
          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              onClick={() => navigate("/login")}
              className="w-full h-10 bg-brand-navy hover:bg-brand-navy-light text-white cursor-pointer"
            >
              Continue to Sign In
            </Button>
            {isError && (
              <Button
                variant="outline"
                className="w-full h-10 cursor-pointer"
                onClick={() => refetch()}
              >
                Try Again
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmailVerifyPage;
