// A stamp that changes with every build. It is added to the address of the scripts and
// stylesheets in public/ ("/scripts/home.js?v=..."), so phones and browsers fetch the new
// copy after each publish instead of keeping an old one.
export const buildStamp = Date.now().toString(36);
