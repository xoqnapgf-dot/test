import { Experience } from "./scene/Experience";
import { Gate, Overlay } from "./ui/Overlay";

export default function App() {
  return (
    <main className="fixed inset-0 overflow-hidden bg-[#040507]">
      <div className="absolute inset-0">
        <Experience />
      </div>
      <Overlay />
      <Gate />
    </main>
  );
}
