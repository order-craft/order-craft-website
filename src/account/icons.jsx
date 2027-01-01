const Svg = ({ children, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const NewsIcon = () => <Svg><path d="M4 5h13v14H6a2 2 0 0 1-2-2V5Z" /><path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 16h3" /></Svg>;
export const OrdersIcon = () => <Svg><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></Svg>;
export const SpendingIcon = () => <Svg><path d="M4 20h16M7 16v-5M12 16V5M17 16v-8" /></Svg>;
export const SettingsIcon = () => <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4 3.800-6 8-6s7.400 2 8 6" /></Svg>;
export const CommentIcon = () => <Svg size={20}><path d="M21 12a8 8 0 0 1-8 8H4l2.200-2.900A8 8 0 1 1 21 12Z" /></Svg>;
export const ShareIcon = () => <Svg size={20}><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" /></Svg>;
export const SmileIcon = () => <Svg size={20}><circle cx="12" cy="12" r="9" /><path d="M8.500 14.500c1.800 2 5.200 2 7 0M9 9.500v.2M15 9.500v.2" /></Svg>;
export const CloseIcon = () => <Svg><path d="m6 6 12 12M18 6 6 18" /></Svg>;
export const ArrowIcon = () => <Svg><path d="m9 5 7 7-7 7" /></Svg>;
export const ScanIcon = () => <Svg size={26}><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h3v3H8zM13 13h3v3h-3zM14 8h2M8 14v2" /></Svg>;
