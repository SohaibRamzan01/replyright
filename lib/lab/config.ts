export const app = {
  name: "ReplyRight",
  slug: "replyright",
  tagline: "Every review answered in your voice. The bad ones reach you first.",
  repoUrl: "https://github.com/SohaibRamzan01/replyright",
  liveUrl: "https://replyright-sohaib.vercel.app",
  portfolioUrl: "https://muhammadsohaib.vercel.app",
  upworkUrl: "https://www.upwork.com/freelancers/sohaibramzan",
} as const;
export function hireUrl() {
  return `${app.portfolioUrl}/?project=${app.slug}#contact`;
}
