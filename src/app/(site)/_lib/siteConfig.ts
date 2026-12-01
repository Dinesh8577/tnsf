/** Public contact details and links (all published on the existing website). */
export const CONTACT = {
  phone: "044 28113630",
  email: "tnsfcontact@gmail.com",
  hours: ["Monday – Friday: 9:30 – 16:00", "Saturday: 10:00 – 13:00"],
  address: ["Tamil Nadu Science Forum", "245, Avvai Shanmugam Salai,", "Gopalapuram, Chennai – 600 086."],
};

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

/** Legacy PHP portal, linked from the header until it is merged into /admin. */
export const PORTAL_URL = "https://portal.tnsf.co.in";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "https://tnsf.co.in";
