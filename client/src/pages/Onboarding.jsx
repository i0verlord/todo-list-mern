import { useNavigate } from "react-router-dom";
import { Ring, ZigzagA, ZigzagB } from "../components/icons.jsx";
import { markOnboarded } from "../lib/storage.js";

export default function Onboarding() {
  const navigate = useNavigate();

  function getStarted() {
    markOnboarded();
    navigate("/", { replace: true });
  }

  return (
    <main className="flex min-h-dvh flex-col bg-white md:flex-row">
      <div className="relative h-[552px] shrink-0 overflow-hidden bg-primary md:h-auto md:w-1/2">
        <ZigzagA className="absolute left-0 top-[107px] h-auto w-[121px] text-primary-soft" />
        <ZigzagB className="absolute right-0 top-[435px] h-auto w-[125px] text-primary-soft" />
        <Ring className="absolute -right-[17px] -top-[46px] size-[88px] text-primary-soft" />
      </div>
      <div className="flex flex-1 flex-col px-6 pb-8 pt-6 md:justify-center md:px-12 md:py-16 lg:px-20">
        <h1 className="text-2xl/9 font-semibold text-black lg:text-4xl/[54px]">Manage What To Do</h1>
        <p className="mt-4 max-w-[307px] text-xs/[18px] font-normal text-label lg:max-w-[400px] lg:text-base/6">
          The best way to manage what you have to do, don't forget your plans
        </p>
        <button
          type="button"
          onClick={getStarted}
          className="mt-auto h-12 w-full bg-primary text-base font-medium text-white md:mt-10 md:w-60"
        >
          Get Started
        </button>
      </div>
    </main>
  );
}
