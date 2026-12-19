// Small hand-rolled shape validator for profile.json with clear error paths.
const fail = (path, msg) => {
  throw new Error(`profile.json invalid at ${path}: ${msg}`);
};
const str = (v, path) => (typeof v === "string" && v.length ? v : fail(path, "expected non-empty string"));
const arr = (v, path) => (Array.isArray(v) ? v : fail(path, "expected array"));

export function validateProfile(p) {
  str(p.name, "name");
  str(p.handle, "handle");
  str(p.headline, "headline");
  str(p.tagline, "tagline");
  str(p.location, "location");
  str(p.email, "email");
  str(p.availability, "availability");
  if (!p.current || typeof p.current !== "object") fail("current", "expected object");
  str(p.current.role, "current.role");
  str(p.current.company, "current.company");
  arr(p.experience, "experience").forEach((e, i) => {
    str(e.role, `experience[${i}].role`);
    str(e.company, `experience[${i}].company`);
    if (!/^\d{4}-\d{2}$/.test(e.start)) fail(`experience[${i}].start`, "expected YYYY-MM");
    if (e.end != null && !/^\d{4}-\d{2}$/.test(e.end)) fail(`experience[${i}].end`, "expected YYYY-MM or null");
  });
  arr(p.education, "education").forEach((e, i) => {
    str(e.degree, `education[${i}].degree`);
    str(e.school, `education[${i}].school`);
  });
  arr(p.certifications, "certifications").forEach((c, i) => str(c.name, `certifications[${i}].name`));
  arr(p.projects, "projects").forEach((pr, i) => {
    str(pr.name, `projects[${i}].name`);
    str(pr.description, `projects[${i}].description`);
    if (pr.repo != null && !/^[\w.-]+\/[\w.-]+$/.test(pr.repo)) fail(`projects[${i}].repo`, "expected owner/name or null");
  });
  arr(p.socials, "socials").forEach((s, i) => {
    str(s.label, `socials[${i}].label`);
    str(s.url, `socials[${i}].url`);
  });
  if (p.blog_posts != null)
    arr(p.blog_posts, "blog_posts").forEach((b, i) => {
      str(b.title, `blog_posts[${i}].title`);
      str(b.url, `blog_posts[${i}].url`);
    });
  return p;
}
