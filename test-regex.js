const regex1 = new RegExp(`^Ikeja \\(non-GRA\\)$`, 'i');
console.log(regex1.test("Ikeja (non-GRA)"));

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const escaped = escapeRegex("Ikeja (non-GRA)");
const regex2 = new RegExp(`^${escaped}$`, 'i');
console.log(regex2.test("Ikeja (non-GRA)"));
