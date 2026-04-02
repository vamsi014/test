import {
  ClockIcon,
  Cog6ToothIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import { useDispatch } from "react-redux";
import { newSession } from "../redux/slices/sessionSlice";
import ContinueLogo from "./svg/ContinueLogo";

export default function Header() {
  const dispatch = useDispatch();

  return (
    <div className="sticky top-0 z-50 flex items-center justify-between border-b border-gray-800 bg-inherit p-2">
      <div className="flex items-center gap-2">
        <ContinueLogo height={18} />
        <span className="text-xs font-bold uppercase tracking-widest">
          Stickybit
        </span>
      </div>

      <div className="flex gap-3 text-gray-400">
        <PlusIcon
          className="h-5 w-5 cursor-pointer hover:text-white"
          onClick={() => dispatch(newSession())}
        />
        <ClockIcon className="h-5 w-5 cursor-pointer hover:text-white" />
        <Cog6ToothIcon className="h-5 w-5 cursor-pointer hover:text-white" />
      </div>
    </div>
  );
}
