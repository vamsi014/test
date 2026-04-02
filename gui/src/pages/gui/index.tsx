import { History } from "../../components/History";
import ContinueLogo from "../../components/svg/ContinueLogo";
import { Chat } from "./Chat";

export default function GUI() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <header
        className="border-vsc-input-border flex shrink-0 flex-row items-center gap-2 border-0 border-b border-solid px-3 py-2"
        role="banner"
      >
        <ContinueLogo height={22} />
      </header>
      <div className="flex min-h-0 flex-1 flex-row overflow-hidden">
        <aside className="4xl:flex border-vsc-input-border no-scrollbar hidden w-96 overflow-y-auto border-0 border-r border-solid">
          <History />
        </aside>
        <main className="no-scrollbar flex flex-1 flex-col overflow-y-auto">
          <Chat />
        </main>
      </div>
    </div>
  );
}
