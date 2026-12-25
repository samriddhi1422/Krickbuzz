
import { Link } from "react-router-dom";
import {
  Activity,
  Trophy,
  Radio,
  Users,
  ArrowRight,
  Zap
} from "lucide-react";

export default function Welcome() {
  const features = [
    {
      icon: Radio,
      title: "Live Scores",
      description: "Follow every delivery in real time."
    },
    {
      icon: Trophy,
      title: "Predictions",
      description: "Make predictions and climb the leaderboard."
    },
    {
      icon: Users,
      title: "Fan Community",
      description: "Chat, connect and enjoy cricket together."
    }
  ];

  return (
    <div className="relative flex min-h-screen min-h-[100svh] items-center justify-center overflow-hidden bg-[#080d18] px-4 py-8 text-white sm:px-6 sm:py-12">

      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px] sm:h-96 sm:w-96" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-72 w-72 rounded-full bg-green-500/10 blur-[100px] sm:h-96 sm:w-96" />

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/[0.03] blur-[100px]" />

      {/* Main content */}
      <main className="relative z-10 mx-auto w-full max-w-md text-center sm:max-w-lg">

        {/* Logo */}
        <div className="mb-6 flex justify-center sm:mb-7">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400 shadow-lg shadow-emerald-500/20 sm:h-20 sm:w-20">
            <Activity
              size={36}
              strokeWidth={2.5}
              className="text-black sm:hidden"
            />
            <Activity
              size={42}
              strokeWidth={2.5}
              className="hidden text-black sm:block"
            />
          </div>
        </div>

        {/* Branding */}
        <h1 className="text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
          KRICK<span className="text-emerald-400">BUZZ</span>
        </h1>

        <p className="mt-3 text-[10px] font-bold tracking-[0.35em] text-emerald-400 sm:text-xs sm:tracking-[0.45em]">
          LIVE CRICKET. REAL FANS.
        </p>

        {/* Hero text */}
        <div className="mt-10 sm:mt-12">
          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            Welcome to the game.
          </h2>

          <p className="mx-auto mt-3 max-w-sm px-2 text-sm leading-7 text-gray-400 sm:text-base">
            Follow every ball, predict match outcomes,
            compete with fans and experience cricket together.
          </p>
        </div>

        {/* Feature cards */}
        <div className="mt-8 grid grid-cols-3 gap-2.5 sm:mt-10 sm:gap-3">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex min-w-0 flex-col items-center rounded-2xl border border-white/[0.07] bg-[#111a2b] px-2 py-4 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/30 sm:px-3 sm:py-5"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 sm:h-12 sm:w-12">
                  <Icon
                    size={21}
                    className="text-emerald-400 sm:hidden"
                  />
                  <Icon
                    size={24}
                    className="hidden text-emerald-400 sm:block"
                  />
                </div>

                <h3 className="text-[10px] font-bold leading-tight text-white sm:text-xs">
                  {feature.title}
                </h3>

                <p className="mt-2 hidden text-center text-[11px] leading-5 text-gray-500 min-[400px]:block">
                  {feature.description}
                </p>
              </div>
            );
          })}

        </div>

        {/* Authentication buttons */}
        <div className="mt-8 space-y-3 sm:mt-10 sm:space-y-4">

          <Link
            to="/register"
            className="group flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-4 text-sm font-extrabold text-black shadow-lg shadow-emerald-500/10 transition duration-300 hover:bg-emerald-300 active:scale-[0.98] sm:text-base"
          >
            Create Account
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          <Link
            to="/login"
            className="flex min-h-14 w-full items-center justify-center rounded-xl border border-white/15 bg-white/[0.02] px-5 py-4 text-sm font-semibold text-white transition duration-300 hover:border-emerald-400/60 hover:bg-emerald-400/5 active:scale-[0.98] sm:text-base"
          >
            Already registered? Login
          </Link>

        </div>

        {/* Bottom tagline */}
        <div className="mt-9 flex items-center justify-center gap-2 sm:mt-10">
          <Zap size={13} className="text-emerald-400" />

          <p className="text-[9px] font-semibold tracking-[0.18em] text-gray-500 sm:text-[10px] sm:tracking-[0.25em]">
            YOUR GAME. YOUR COMMUNITY. YOUR KRICKBUZZ.
          </p>
        </div>

      </main>
    </div>
  );
}
