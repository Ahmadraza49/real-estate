// Company contact details, set in client/.env (or the hosting dashboard). Anything left empty is hidden on the site.
const env = import.meta.env;

// country code + number, digits only, e.g. 923001234567
export const WHATSAPP_NUMBER = (env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

export const whatsappLink = (text = "Hi, I'd like to know more about your properties.") =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` : null;

export const SOCIAL_LINKS = {
  facebook: env.VITE_FACEBOOK_URL || "",
  instagram: env.VITE_INSTAGRAM_URL || "",
  linkedin: env.VITE_LINKEDIN_URL || "",
};
