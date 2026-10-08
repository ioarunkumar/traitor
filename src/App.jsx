import { useEffect, useState } from "react";
import Join from "./Join";
import Admin from "./Admin";
import RulesPage from "./RulesPage";

export default function App() {
  const [h, setH] = useState(location.hash);
  useEffect(() => {
    const f = () => setH(location.hash);
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  if (h.startsWith("#/admin")) return <Admin />;
  if (h.startsWith("#/rules")) return <RulesPage />;
  const m = h.match(/^#\/join\/(.+)$/);
  return <Join code={m ? decodeURIComponent(m[1]).toUpperCase() : null} />;
}
