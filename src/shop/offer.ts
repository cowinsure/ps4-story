// What the shop promises. Every story's offer section reads from here, so the promises stay the same everywhere.
// These are the shop's own policies: confirm each one matches how you actually run the business before going live.

export const PROMISE = {
  eyebrow: "Premium controllers only",
  headline: "Only controllers we'd play with ourselves",
  body: "We don't stock copies, refurbished shells or whatever was cheapest that week. Every controller is checked by hand before it leaves, so the first match you play with it feels like the last one you'll remember.",
};

export const PERKS: Array<{ title: string; text: string }> = [
  { title: "Tested before it ships", text: "Every button, stick, trigger, motor and the battery, checked by hand." },
  { title: "Genuine, never refurbished", text: "No copies, no re-shelled pads, no mystery parts inside." },
  { title: "7-day replacement", text: "If anything is wrong when it arrives, we replace it." },
  { title: "Cash on delivery", text: "Pay when it's in your hands, or use bKash or Nagad." },
];

/** The hand check every controller passes before dispatch. */
export const CHECKS = [
  "Stick drift test, both sticks",
  "Every face button and the d-pad",
  "L1, R1 and full L2, R2 travel",
  "L3 and R3 clicks",
  "Both rumble motors",
  "Light bar, all colours",
  "Touch pad, two fingers and click",
  "Six-axis motion sensor",
  "Speaker and headset jack",
  "Battery holds charge",
  "USB charging",
  "Bluetooth pairing",
];
