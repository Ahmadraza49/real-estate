// Hides visitors' contact details from the public read-only demo account.

export const maskEmail = (email = "") => {
  const [user, domain] = String(email).split("@");
  if (!domain) return "***";
  return `${user.slice(0, 2)}***@${domain}`;
};

export const maskPhone = (phone = "") => {
  const s = String(phone);
  if (!s) return s;
  return s.slice(0, 3) + s.slice(3, -2).replace(/\d/g, "*") + s.slice(-2);
};
