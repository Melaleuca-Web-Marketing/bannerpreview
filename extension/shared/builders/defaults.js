// Defaults shared by the extension and the builder API.

// Widths match the Tailwind breakpoints in the live app.css (xs 415, sm 576, md 768, lg 992, xl 1210).
export const DEFAULT_DEVICES = [
  { name: "XXS", width: 320 },
  { name: "XS", width: 415 },
  { name: "SM", width: 576 },
  { name: "MD", width: 768 },
  { name: "LG", width: 992 },
  { name: "XL", width: 1210 },
];

export const DEFAULT_STYLESHEETS = [
  "https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap",
  "https://fonts.googleapis.com/css?family=Material+Icons&display=swap",
  "https://use.typekit.net/wjp1ony.css",
  "https://use.typekit.net/evb6qcz.css",
  "https://use.typekit.net/kwr5xtp.css",
  "https://use.typekit.net/rft8kwo.css",
  "https://www.melaleuca.com/assets/productstore/css/app.css",
];

export const DEFAULT_BASE_HREF = "https://www.melaleuca.com/";
