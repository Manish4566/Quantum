import React from 'react';
import type { Tool } from './types';

// Icon Components
// Fix: Updated all icon components to accept SVG props to allow className to be passed for sizing.
const BrainCircuitIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 2a10 10 0 0 0-10 10c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85v2.72c0 .27.16.59.67.5A10 10 0 0 0 22 12a10 10 0 0 0-10-10z"/></svg>);
const GlobeIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20z"/><path d="M2 12h20"/></svg>);
const LayersIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>);
const SmileIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>);
const GitMergeIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 1 9 9"/></svg>);
const FilmIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>);
const HeartIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>);
const MoonIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>);
const MaximizeIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>);
const FingerprintIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-4.38-.2-6.52"/><path d="M6 18.17c.07.6.15 1.2.25 1.83"/><path d="M8.65 20.35c.21.6.46 1.2.75 1.65"/><path d="M12 6.88c.63 1.13 1.44 2.13 2.24 3.12"/><path d="M18.17 10.32c1.42 1.42 2.68 3.23 3.48 5.68"/><path d="M4.17 11.65C2.81 13.01 2 14.83 2 17"/><path d="M4.4 3.5C2.7 5.8 2 8.7 2 12c0 2.2.5 4.3 1.4 6.1"/></svg>);
const SaveIcon = (props: React.SVGProps<SVGSVGElement>) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>);
const HomeIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const SparklesIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>;
const PaletteIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.667 0-.422-.182-.833-.476-1.12-.297-.29-.703-.478-1.128-.478H11c-.55 0-1-.45-1-1v-1c0-.55.45-1 1-1h1c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1V8c0-.55.45-1 1-1h1c.55 0 1-.45 1-1V6c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1V4c0-.55.45-1 1-1h1.5c.28 0 .5.22.5.5v1.083c0 .28.224.508.502.508.28 0 .502-.227.502-.508V3.5c0-.28.22-.5.5-.5H17c.55 0 1 .45 1 1v1c0 .55-.45 1-1 1h-1c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h1c.55 0 1 .45 1 1v1c0 .55-.45 1-1 1h-1c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h1c.55 0 1 .45 1 1v1c0 .55.45 1 1 1h1.5c.28 0 .5-.22.5-.5v-1.083c0-.28-.224-.508-.502-.508.28 0-.502.227-.502.508V20.5c0 .28-.22.5-.5.5H13c-.55 0-1-.45-1-1v-1c0-.55.45-1 1-1h1c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1v-1c0-.55.45-1 1-1h1c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1h-1c-.55 0-1-.45-1-1V7c0-.55.45-1 1-1h1.5c.28 0 .5.22.5.5v1.083c0 .28.224.508.502.508.28 0 .502-.227.502.508V5.5c0-.28.22-.5.5-.5H19c.55 0 1 .45 1 1v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1c0-2.76-2.24-5-5-5Z"/></svg>;
const WandIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2 18.28V22h3.72L19.92 5.36a1.21 1.21 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/></svg>;
const ShuffleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="16 21 21 21 21 16"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>;
const BookOpenIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
const UserSquareIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/></svg>;
const ShapesIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8.3 10a.7.7 0 0 1-.6-1.1l4-7a.7.7 0 0 1 1.2 0l4 7a.7.7 0 0 1-.6 1.1Z"/><path d="M12 22a7 7 0 0 1-7-7V9a.7.7 0 0 1 .7-.7h12.6a.7.7 0 0 1 .7.7v6a7 7 0 0 1-7 7Z"/><path d="M22 19.5h-2.5a.5.5 0 0 0-.5.5v2.5a.5.5 0 0 1-1 0V17a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 0 1 0V17a2 2 0 0 0-2-2h-2.5a.5.5 0 0 0-.5.5v2.5a.5.5 0 0 1-1 0Z"/><path d="M2 19.5h2.5a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 0 1 0V17a2 2 0 0 0-2-2H1.5a.5.5 0 0 0-.5.5v2.5a.5.5 0 0 1 1 0V17a2 2 0 0 1 2-2h2.5a.5.5 0 0 1 .5.5v2.5a.5.5 0 0 0 1 0Z"/></svg>;

// New Vision Intelligence Icons
const MemoryIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 13.371h6l2.408-4.817L12.893 14l1.7-3.4h3.398"/><path d="M14 6.629h4l1.365 2.731L22 8.371"/><path d="M12 20.5s.33-5.5-2.33-5.5S5 20.5 5 20.5"/><path d="M15.67 20.5s.33-5.5 2.33-5.5S22 20.5 22 20.5"/><rect width="14" height="8" x="5" y="2" rx="2"/></svg>;
const AlertTriangleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
const RulerIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L3 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0L18 11.7"/><path d="m17.6 7.8 1.1-1.1"/><path d="m14.2 11.2 1.1-1.1"/><path d="m10.8 14.6 1.1-1.1"/><path d="m7.4 18 1.1-1.1"/><path d="m18 12.2-2.2-2.2"/><path d="m12.3 17.9-2.2-2.2"/></svg>;
const SparkleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M9.93 2.07a1 1 0 0 1 .14 1.4l-4.24 4.24a1 1 0 0 1-1.4-1.42l4.24-4.24a1 1 0 0 1 1.26-.02z"/><path d="M14.07 15.37a1 1 0 0 1 .14 1.4l-4.24 4.24a1 1 0 0 1-1.4-1.42l4.24-4.24a1 1 0 0 1 1.26-.02z"/><path d="m2.07 14.07.02.02a1 1 0 0 1-.04 1.4l-1.18 1.18a1 1 0 0 1-1.42-1.42l1.18-1.18a1 1 0 0 1 1.4-.02z"/><path d="m12.63 2.07.02.02a1 1 0 0 1-.04 1.4l-1.18 1.18a1 1 0 0 1-1.42-1.42l1.18-1.18a1 1 0 0 1 1.4-.02z"/><path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"/><path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/><path d="M12 4v-2"/><path d="M12 22v-2"/><path d="m19.07 4.93-1.4-1.4"/><path d="m6.33 19.07-1.4-1.4"/><path d="M20 12h2"/><path d="M2 12h2"/><path d="m19.07 19.07-1.4-1.4"/><path d="m6.33 4.93-1.4-1.4"/></svg>;
const SigmaIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 7V4H6v3"/><path d="M21 18v-3H3v3"/><path d="m18 4-6 8-6-8"/></svg>;
const UsersIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const PackageIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16.5 9.4a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0z"/><path d="M12 15.4V22"/><path d="m9 19 3 3 3-3"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
const CodeIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>;
const ScissorsIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>;
const ShieldIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const QrCodeIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h7v7h-7z"/></svg>;


export const TOOLS: Record<string, Tool> = {
  Home: {
    id: 'Home', name: 'Home', description: '', longDescription: '', icon: <HomeIcon />,
  },
  // --- Generative Tools ---
  ThoughtToImage: {
    id: 'ThoughtToImage',
    name: 'Thought-to-Image Engine',
    description: 'Directly translates text into images.',
    longDescription: 'The foundational tool for creation. Describe any scene, object, or character, and the Mind Sketch AI will render a high-fidelity image based on your exact words. Supports multiple languages.',
    icon: <SparklesIcon />,
  },
  MultiStyleFusion: {
    id: 'MultiStyleFusion',
    name: 'Multi-Style Fusion',
    description: 'Blends multiple art styles into one.',
    longDescription: 'Become an art director. Specify percentages of different styles (e.g., 50% Realistic, 30% Anime, 20% Cyberpunk) to create a unique, hybrid aesthetic that has never been seen before.',
    icon: <PaletteIcon />,
  },
  PixelSurgery: {
    id: 'PixelSurgery',
    name: 'Pixel Surgery (Edit & Rebuild)',
    description: 'Perform precise object-level editing.',
    longDescription: 'Manipulate images with surgical precision using natural language. Instruct the AI to remove objects, change colors, alter shapes, or add new elements, and watch it execute your commands flawlessly.',
    icon: <WandIcon />,
  },
  RealitySwitch: {
    id: 'RealitySwitch',
    name: 'Reality Switch Mode',
    description: 'Instantly alters image context and mood.',
    longDescription: 'Transform the fundamental reality of an image. Instantly switch from day to night, sunny to rainy, or even transform a modern scene into a cyberpunk or vintage aesthetic with a single command.',
    icon: <ShuffleIcon />,
  },
  StoryToScene: {
    id: 'StoryToScene',
    name: 'Auto Story-to-Scene Engine',
    description: 'Generates illustrations for stories.',
    longDescription: 'Bring any narrative to life. Paste an entire story, and the engine will automatically identify key scenes, generate detailed art prompts, and produce a series of high-definition illustrations.',
    icon: <BookOpenIcon />,
  },
  NeuralImagination: {
    id: 'NeuralImagination',
    name: 'Neural Imagination Engine',
    description: 'Generates concepts from vague ideas.',
    longDescription: 'Speak in vague terms or abstract concepts. The engine intuits your intent, auto-creating a full scene with appropriate lighting, color palettes, camera angles, and even hidden symbolism. No detailed prompting required.',
    icon: <BrainCircuitIcon />,
  },
  RealityFabricator: {
    id: 'RealityFabricator',
    name: 'Reality Fabricator',
    description: 'Builds entire new worlds from scratch.',
    longDescription: 'Provide a core concept and watch as the AI constructs a complete fictional world, defining its unique laws of physics, cultural evolution, ecosystems, weather systems, architecture, and native creatures.',
    icon: <GlobeIcon />,
  },
  QuantumShift: {
    id: 'QuantumShift',
    name: 'Quantum-Shift Generator',
    description: 'Creates parallel universe variations.',
    longDescription: 'Input a single image concept and generate ten alternate-universe variations. Each version is rooted in a different set of physical laws and aesthetic principles, offering a glimpse into what could have been.',
    icon: <LayersIcon />,
  },
  EmotionToWorld: {
    id: 'EmotionToWorld',
    name: 'Emotion-to-World Creator',
    description: 'Translates emotions into environments.',
    longDescription: 'Select an emotion and the AI will generate a complete environmental scene that embodies it. Experience landscapes sculpted by joy, cities shaped by melancholy, or forests painted with tranquility.',
    icon: <SmileIcon />,
  },
  MultiRealityHybridizer: {
    id: 'MultiRealityHybridizer',
    name: 'Multi-Reality Hybridizer',
    description: 'Fuses multiple realities into one.',
    longDescription: 'Combine two or more images to create a new, merged reality. This is not a simple overlay; the engine forges an entirely new hybrid universe with its own consistent logic and aesthetic.',
    icon: <GitMergeIcon />,
  },
  TimeFlowRenderer: {
    id: 'TimeFlowRenderer',
    name: 'Time-Flow Renderer',
    description: 'Turns still images into living photos.',
    longDescription: 'Breathe life into static images. The renderer adds the dimension of time, introducing subtle motion, wind, and physics to create a dynamic, looping visual that feels alive.',
    icon: <FilmIcon />,
  },
  SoulMirrorSymbolicEngine: {
    id: 'SoulMirrorSymbolicEngine',
    name: 'Soul-Mirror Symbolic Engine',
    description: 'Converts feelings into symbolic art.',
    longDescription: 'Express your deepest emotions and the engine will translate them into profound, symbolic visual art. It intelligently inserts hidden objects and metaphors that represent your inner state.',
    icon: <HeartIcon />,
  },
  DreamMachine: {
    id: 'DreamMachine',
    name: 'AI Dream Machine',
    description: 'Recreates dreams with dream-physics.',
    longDescription: 'Describe your dream and the AI will reconstruct it as a realistic visual. It specializes in dream-physics, including impossible geometry, floating objects, and surreal, shifting landscapes.',
    icon: <MoonIcon />,
  },
  SceneTeleporter: {
    id: 'SceneTeleporter',
    name: 'Scene Teleporter',
    description: 'Expands scenes beyond their frames.',
    longDescription: 'See what lies beyond the canvas. The Scene Teleporter uses world inference to expand any image, simulating 360° extensions of the scene to the left, right, top, and bottom.',
    icon: <MaximizeIcon />,
  },
  PersonalityDrivenArtEngine: {
    id: 'PersonalityDrivenArtEngine',
    name: 'Personality-Driven Art Engine',
    description: 'Develops an art style unique to you.',
    longDescription: 'As you use QuantumVision, the engine analyzes your behavior and choices to define your unique Art Personality Code (APC). It then generates images that align with your personal, evolving aesthetic.',
    icon: <FingerprintIcon />,
  },
  MemoryAwareCharacterEngine: {
    id: 'MemoryAwareCharacterEngine',
    name: 'Memory-Aware Character Engine',
    description: 'Maintains character consistency.',
    longDescription: 'Create a character and ensure their appearance remains consistent across multiple scenes and scenarios. Provide reference images or detailed descriptions, and the AI will remember and maintain the character\'s look.',
    icon: <UserSquareIcon />,
  },
  ConsciousCompositionEngine: {
    id: 'ConsciousCompositionEngine',
    name: 'Conscious Composition Engine',
    description: 'Arranges scenes with artistic principles.',
    longDescription: 'Go beyond simple generation. Specify elements for a scene and choose a compositional rule (like the Rule of Thirds or Golden Ratio). The AI will intelligently arrange the elements for a perfectly balanced and aesthetic result.',
    icon: <ShapesIcon />,
  },
  SavedProjects: {
    id: 'SavedProjects',
    name: 'Saved Projects',
    description: 'Access your saved creations.',
    longDescription: 'Browse, review, and rebuild your saved projects from every tool. Your creative history, all in one place.',
    icon: <SaveIcon />,
  },

  // --- New Vision Intelligence Tools ---
  ObjectMemory: {
    id: 'ObjectMemory',
    name: 'Object Memory AI',
    description: 'Compares images to detect changes or missing items.',
    longDescription: 'Upload a "before" and "after" image. The AI analyzes both, registers all objects, and generates a detailed report on any changes, additions, or missing items between the two scenes.',
    icon: <MemoryIcon />,
  },
  DamageDetector: {
    id: 'DamageDetector',
    name: 'Damage Detector Pro',
    description: 'Detects physical damage in objects, cars, or buildings.',
    longDescription: 'Upload an image of an object, and the AI will scan for physical damage like cracks, dents, and scratches. It provides a damage report with severity scores and repair suggestions.',
    icon: <AlertTriangleIcon />,
  },
  VisionToBlueprint: {
    id: 'VisionToBlueprint',
    name: 'Vision-to-Blueprint',
    description: 'Converts a photo of a room or object into a 2D blueprint.',
    longDescription: 'Transform a photograph of any room, house, or object into a clean 2D blueprint sketch, complete with estimated measurements and a 3D layout plan.',
    icon: <RulerIcon />,
  },
  SceneRebuild: {
    id: 'SceneRebuild',
    name: 'Scene Rebuild AI',
    description: 'Restores low-quality, old, or incomplete images.',
    longDescription: 'Breathe new life into old photos. This tool reconstructs low-quality, broken, or incomplete images into full HD, restored versions, intelligently auto-filling any missing areas.',
    icon: <SparkleIcon />,
  },
  RealWorldMath: {
    id: 'RealWorldMath',
    name: 'Real-World Math Solver',
    description: 'Calculates height, distance, volume, or area from a photo.',
    longDescription: 'Use your camera as a calculator. This AI analyzes an image to calculate real-world measurements like height, distance, angle, volume, area, or object size, presenting the results clearly.',
    icon: <SigmaIcon />,
  },
  EmotionScanner: {
    id: 'EmotionScanner',
    name: 'Emotion Scanner Vision',
    description: 'Analyzes faces to detect mood and micro-expressions.',
    longDescription: 'With user consent, this tool analyzes human faces in an image to detect mood, stress levels, confidence, and micro-expressions, providing a detailed emotion chart. (Consent is required).',
    icon: <UsersIcon />,
  },
  ProductMaker: {
    id: 'ProductMaker',
    name: 'Instant Product Maker',
    description: 'Converts an object photo into product marketing assets.',
    longDescription: 'Turn any object into a marketable product. Upload a photo, and the AI will generate a 3D product model, a suitable logo, packaging design, and an eCommerce-ready listing image.',
    icon: <PackageIcon />,
  },
  VisionCodeGenerator: {
    id: 'VisionCodeGenerator',
    name: 'Vision Code Generator',
    description: 'Generates UI code (React, HTML/CSS) from an image.',
    longDescription: 'The ultimate developer assistant. Upload a screenshot or mockup of a user interface, and the AI will generate complete, functional code in React, Flutter, or HTML/CSS.',
    icon: <CodeIcon />,
  },
  HyperStyleTransfer: {
    id: 'HyperStyleTransfer',
    name: 'Hyper Style Transfer Lab',
    description: 'Applies extreme visual styles to any image.',
    longDescription: 'Go beyond simple filters. Completely transform the look and feel of your images by applying extreme visual styles like Anime, Cyberpunk, Cinematic, Watercolor, and more.',
    icon: <PaletteIcon />, // Re-using PaletteIcon
  },
  SceneSplitMerge: {
    id: 'SceneSplitMerge',
    name: 'Scene Split & Merge',
    description: 'Splits objects from one image and merges into another.',
    longDescription: 'The ultimate photo-compositing tool. Automatically split objects or people from one image and seamlessly merge them into a new scene, matching lighting and perspective.',
    icon: <ScissorsIcon />,
  },

  RiskVision: {
    id: 'RiskVision',
    name: 'Risk & Suspicion Vision',
    description: 'Detects risky or unsafe elements in a scene.',
    longDescription: 'An AI safety inspector. This tool analyzes an image to detect risky areas, unsafe conditions, or potential hazards, providing a risk heatmap and safety notes. (Does not perform personal identification).',
    icon: <ShieldIcon />,
  },
  FraudDetection: {
    id: 'FraudDetection',
    name: 'Smart Fraud Detection',
    description: 'Detects fake QR codes, screenshots, or IDs.',
    longDescription: 'Your digital authenticator. Upload an image of a QR code, screenshot, or ID card, and the AI will analyze it for signs of forgery or tampering, providing an authenticity score.',
    icon: <QrCodeIcon />,
  },
};

export const TOOL_ORDER: (keyof typeof TOOLS)[] = [
  'Home',
  'ThoughtToImage',
  'MultiStyleFusion',
  'PixelSurgery',
  'RealitySwitch',
  'StoryToScene',
  'NeuralImagination',
  'RealityFabricator',
  'QuantumShift',
  'EmotionToWorld',
  'MultiRealityHybridizer',
  'TimeFlowRenderer',
  'SoulMirrorSymbolicEngine',
  'DreamMachine',
  'SceneTeleporter',
  'PersonalityDrivenArtEngine',
  'MemoryAwareCharacterEngine',
  'ConsciousCompositionEngine',
  // New Tools
  'ObjectMemory',
  'DamageDetector',
  'VisionToBlueprint',
  'SceneRebuild',
  'RealWorldMath',
  'EmotionScanner',
  'ProductMaker',
  'VisionCodeGenerator',
  'HyperStyleTransfer',
  'SceneSplitMerge',
  'RiskVision',
  'FraudDetection',
  // End New Tools
  'SavedProjects',
];