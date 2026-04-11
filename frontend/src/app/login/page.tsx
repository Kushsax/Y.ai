import Link from "next/link";
import { Youtube, Mail, ChevronLeft } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a0a]">
      {/* Background Glow Elements */}
      <div className="absolute top-[-10%] left-[-10%] h-[50vh] w-[50vw] rounded-full bg-brand-orange/20 blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] h-[50vh] w-[50vw] rounded-full bg-orange-600/10 blur-[120px]"></div>

      {/* Back to Home Navigation */}
      <nav className="absolute top-0 left-0 w-full p-6">
        <Link href="/" className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
          <ChevronLeft size={16} />
          Back to home
        </Link>
      </nav>

      {/* Login Card */}
      <div className="z-10 w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.02] p-10 backdrop-blur-xl shadow-[0_0_50px_#00000080]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-orange-600 shadow-[0_0_30px_#ff6b35aa]">
            <Youtube size={32} className="text-white" />
          </div>
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-white">Welcome Back</h1>
          <p className="text-sm text-gray-400">Connect your YouTube account to unlock AI-driven insights.</p>
        </div>

        <div className="flex flex-col gap-4">
          <a
            href="http://localhost:5005/auth/google"
            className="group flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 py-3.5 text-sm font-medium text-white transition hover:bg-white/10 hover:shadow-[0_0_20px_#ffffff10]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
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
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </a>

          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="mx-4 text-xs font-medium text-gray-500">OR</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <button disabled className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/5 bg-transparent py-3.5 text-sm font-medium text-gray-500 cursor-not-allowed">
            <Mail size={18} />
            Continue with Email
          </button>
        </div>

        <div className="mt-8 text-center text-xs text-gray-500">
          By continuing, you agree to our <a href="#" className="underline transition hover:text-white">Terms of Service</a> and <a href="#" className="underline transition hover:text-white">Privacy Policy</a>.
        </div>
      </div>
    </main>
  );
}
