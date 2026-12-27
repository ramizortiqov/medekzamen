const I = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const IconDots = () => (<svg {...I} fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="12" cy="19" r="1.9" /></svg>);
export const IconDownload = () => (<svg {...I}><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M5 20h14" /></svg>);
export const IconSend = () => (<svg {...I}><path d="M21 3 10 14" /><path d="m21 3-7 18-4-7-7-4 18-7Z" /></svg>);
export const IconShare = () => (<svg {...I}><circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="m8.3 10.7 7.4-4.3" /><path d="m8.3 13.3 7.4 4.3" /></svg>);

const N = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" }) as const;
export const IconHome = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><path d="M3 10.6 12 3l9 7.6" /><path d="M5.2 9.3V19a2 2 0 0 0 2 2h2.6v-5.6a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1V21h2.6a2 2 0 0 0 2-2V9.3" /></svg>
);
export const IconUser = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><circle cx="12" cy="8" r="4.2" /><path d="M4.2 20.6c.6-3.9 3.7-6.2 7.8-6.2s7.2 2.3 7.8 6.2" /></svg>
);

export const IconExam = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><path d="M22 9 12 4 2 9l10 5 10-5Z" /><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /><path d="M22 9v6" /></svg>
);
export const IconBook = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><path d="M12 6.5C10.5 5 8 4.5 3 4.5V18c5 0 7.5.5 9 2 1.5-1.5 4-2 9-2V4.5c-5 0-7.5.5-9 2Z" /><path d="M12 6.5V20" /></svg>
);
export const IconFlask = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><path d="M9 3h6" /><path d="M10 3v6L4.6 18.2A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.8L14 9V3" /><path d="M7.5 15h9" /></svg>
);
export const IconVideo = ({ size = 24 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="m16 10.5 5-3v9l-5-3" /></svg>
);
export const IconEye = ({ size = 20 }: { size?: number }) => (
  <svg {...N(size)} aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const IconHeart = ({ size = 24, filled = false }: { size?: number; filled?: boolean }) => (
  <svg {...N(size)} fill={filled ? "currentColor" : "none"} aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.1-8.5 11.1Z" /></svg>
);
