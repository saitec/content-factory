import { newbizEmail } from "../herdunherd/_components/paths";

/**
 * Everything that depends on the studio's name lives here. The name is not locked yet (Sai confirms it,
 * then the domain follows), so a rename is a change to this file and nothing else.
 */
export const brand = {
  name: "herdunherd",
  /** The wordmark, split so the second half can be set apart. */
  mark: ["herd", "unherd"] as const,
  email: newbizEmail,
  inviteLine:
    "We work only with brands that want to make a difference, and set them up with next-generation creative systems.",
  instagram: "https://www.instagram.com/",
  linkedin: "https://www.linkedin.com/",
};

export const inviteHref = `mailto:${brand.email}?subject=${encodeURIComponent(`Invite request for ${brand.name}`)}&body=${encodeURIComponent(
  "Brand:\nWebsite:\nWhat you want to make:\n",
)}`;
