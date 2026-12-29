import { useEffect, useState } from "react";
import { api } from "./api";

// Asks the server once whether "Forgot password" works on this site (it needs email set up on the live site).
let cached;
const load = () => (cached ??= api("/auth/options").catch(() => ({ passwordReset: false })));

export function usePasswordReset() {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let alive = true;
    load().then((o) => alive && setAvailable(Boolean(o.passwordReset)));
    return () => {
      alive = false;
    };
  }, []);
  return available;
}
