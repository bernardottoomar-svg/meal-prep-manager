import React from "react";
const paths: Record<string, string> = { book: 'M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14M8 7h8M8 11h6', snow: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3', calendar: 'M4 5h16a1 1 0 0 1 1 1v15H3V6a1 1 0 0 1 1-1ZM7 2v6M17 2v6M3 11h18M7 15h2M12 15h2', chart: 'M3 3v18h18M6 16l5-6 4 3 5-7', pot: 'M3 9h18v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM1 11h2M21 11h2M7 5h10M10 2h4', settings: 'M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z' };
export function Icon({ name }: {
    name: string;
}) { return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>; }
export function Empty({ icon, title, children }: {
    icon: string;
    title: string;
    children: React.ReactNode;
}) { return <div className="card empty"><Icon name={icon}/><h3>{title}</h3><p>{children}</p></div>; }
