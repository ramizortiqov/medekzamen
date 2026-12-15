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
