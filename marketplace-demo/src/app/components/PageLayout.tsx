import React from "react";

export function PageLayout({
  title,
  subtitle,
  children,
  right
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="container">
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">{title}</h1>
          {subtitle ? <div className="pageSubtitle">{subtitle}</div> : null}
        </div>
        {right ? <div className="pageHeaderRight">{right}</div> : null}
      </div>
      {children}
    </div>
  );
}
