const base = { width: 20, height: 20, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false };
const line = { ...base, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

export const WhatsApp = () => (
  <svg {...base} fill="currentColor">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.200-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-1 .9-1 2.300s1 2.700 1.100 2.900c.1.200 2 3.100 4.900 4.300 1.800.8 2.500.8 3.400.7.500-.1 1.500-.6 1.800-1.200.2-.6.2-1.100.1-1.200l-.5-.300Z" />
  </svg>
);
export const Phone = () => (
  <svg {...line}><path d="M22 16.900v3a2 2 0 0 1-2.200 2 19.800 19.800 0 0 1-8.600-3.100 19.500 19.500 0 0 1-6-6A19.800 19.800 0 0 1 2.100 4.200 2 2 0 0 1 4.100 2h3a2 2 0 0 1 2 1.700c.1 1 .4 1.900.7 2.800a2 2 0 0 1-.5 2.100L8.100 9.900a16 16 0 0 0 6 6l1.300-1.300a2 2 0 0 1 2.100-.4c.9.300 1.800.6 2.800.7a2 2 0 0 1 1.700 2Z" /></svg>
);
export const Mail = () => (
  <svg {...line}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
);
export const Person = () => (
  <svg {...line}><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4 3.800-6 8-6s7.400 2 8 6" /></svg>
);
export const Play = () => (<svg {...base} fill="currentColor"><path d="M7 4.500v15l12.500-7.500L7 4.500Z" /></svg>);
export const Pause = () => (<svg {...base} fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>);
