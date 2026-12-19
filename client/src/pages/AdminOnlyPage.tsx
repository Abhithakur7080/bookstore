import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";

const NotAuthorizedPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-brand-paper surface-grid flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-10 text-center shadow-xs space-y-6">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-600">
            403 Restricted
          </p>
          <h1 className="font-serif-display text-3xl font-semibold text-brand-navy">
            Access denied
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            This area is restricted to store administrators. Contact your
            workspace owner if you believe you should have access.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>
          <Button
            asChild
            className="flex-1 bg-brand-navy hover:bg-brand-navy-light text-white"
          >
            <Link to="/">
              <Home className="w-4 h-4" />
              Return Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotAuthorizedPage;
