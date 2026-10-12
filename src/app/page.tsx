import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F2] font-sans">
      <main className="flex w-full max-w-4xl flex-col items-center gap-12 p-8 text-center sm:p-20">
        <div className="flex flex-col items-center gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-xl shadow-green-900/5 transition-transform hover:scale-105 duration-300">
            <Image
              src="/logo.png"
              alt="KisanConnect Logo"
              width={120}
              height={120}
              priority
              className="object-contain"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-5xl font-extrabold tracking-tight text-[#1a3a08]">
              KisanConnect Admin
            </h1>
            <p className="text-lg text-zinc-600 font-medium">
              Empowering sustainable agriculture through smart management.
            </p>
          </div>
        </div>

        <div className="grid gap-4 w-full max-w-sm">
          <Link
            href="/dashboard"
            className="flex h-14 items-center justify-center rounded-2xl bg-[#3B6D11] text-white text-lg font-bold shadow-lg shadow-green-900/20 transition-all hover:bg-[#2d540d] hover:translate-y-[-2px] active:translate-y-[0px]"
          >
            Enter Dashboard
          </Link>
          <p className="text-zinc-400 text-sm">
            Authorized Personnel Only
          </p>
        </div>

        <div className="pt-12 border-t border-zinc-200 w-full flex justify-center gap-8 text-zinc-400 text-sm font-medium">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            System Active
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            v0.1.0 Beta
          </div>
        </div>
      </main>
    </div>
  );
}
