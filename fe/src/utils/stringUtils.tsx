import React from "react";

export const shortenUrl = (url: string, maxLength = 50) => {
  if (!url) return "";
  const short = url.length > maxLength ? `${url.slice(0, maxLength)}...` : url;
  return <span title={url}>{short}</span>;
};
