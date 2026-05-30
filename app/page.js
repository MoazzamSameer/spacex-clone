import Navbar from "@/components/Navbar";
import Panel from "@/components/Panel";
import SubscribeForm from "@/components/SubscribeForm";
import Footer from "@/components/Footer";
import { sections } from "@/lib/sections";

export default function Home() {
  return (
    <>
      <span id="top" aria-hidden="true" />
      <Navbar />
      <main>
        {sections.map((section, i) => (
          <Panel key={section.id} section={section} priority={i === 0} />
        ))}
        <SubscribeForm />
      </main>
      <Footer />
    </>
  );
}
