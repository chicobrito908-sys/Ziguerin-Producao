import React from 'react';

export const Logo = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Background Squircle - subtle and professional */}
    <rect
      x="10"
      y="10"
      width="80"
      height="80"
      rx="24"
      className="fill-blue-600 dark:fill-blue-500"
    />
    {/* Modern Geometric Z */}
    <path
      d="M30 35H70L30 65H70"
      stroke="white"
      strokeWidth="12"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Subtle Accent Detail - a small dot or line to make it unique */}
    <circle cx="70" cy="35" r="4" fill="white" className="opacity-50" />
  </svg>
);
