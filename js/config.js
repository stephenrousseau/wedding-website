/**
 * Site configuration for Taylor & Steve's wedding website.
 *
 * Update `rsvpUrls` with your two Google Form links before publishing.
 * Update `accessCodes` if you choose to share a single URL (`index.html`)
 * with audience-specific passcodes instead of direct links (`friends.html` / `parents.html`).
 */
window.WEDDING_CONFIG = {
  rsvpUrls: {
    // Replace these placeholders with your actual Google Form URLs
    friends: "https://docs.google.com/forms/d/e/1FAIpQLSfH-oSGl6LooeGuFga5o6ZEi0dj_XBq4fvCsjMYlAcWYKn3-A/viewform",
    parents: "https://docs.google.com/forms/d/e/1FAIpQLSexrWN_T1mt9FJzi7Rh-rjUP1n_9HU0lv47uqBOGGVCZsvO2A/viewform",
  },

  // Optional invite codes used on index.html (case-insensitive).
  // Tip: You can also bypass the gate completely by sharing direct links
  // to friends.html or parents.html (or renaming those files to custom URLs).
  accessCodes: {
    friends: {
      code: "adriatic",
      target: "friends.html",
    },
    parents: {
      code: "dalmatian",
      target: "parents.html",
    },
  },
};
