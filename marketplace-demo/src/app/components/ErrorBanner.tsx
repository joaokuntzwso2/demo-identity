import React from "react";

export function ErrorBanner({
  title,
  message,
  actions
}: {
  title: string;
  message?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="errorBanner">
      <div className="errorBanner__icon">!</div>
      <div className="errorBanner__content">
        <div className="errorBanner__title">{title}</div>
        {message ? <div className="errorBanner__message">{message}</div> : null}
        {actions ? <div className="errorBanner__actions">{actions}</div> : null}
      </div>
    </div>
  );
}
