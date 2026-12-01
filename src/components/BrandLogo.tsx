import React from 'react';

interface BrandLogoProps {
  size?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 44 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="شعار BLACK GYM 1"
    >
      <rect x="3" y="3" width="58" height="58" rx="12" stroke="#C6A45B" strokeWidth="1.6" />
      <path
        d="M14 20H24.5C28.2 20 30.5 22 30.5 25C30.5 27.3 29.1 29 27.1 29.6C29.6 30.2 31.2 32.1 31.2 34.8C31.2 38.2 28.6 40.4 24.4 40.4H14V20ZM18.4 28.1H23.8C25.5 28.1 26.5 27.2 26.5 25.6C26.5 24.1 25.5 23.3 23.6 23.3H18.4V28.1ZM18.4 37.1H24.1C26.1 37.1 27.1 36.1 27.1 34.4C27.1 32.7 26 31.6 23.9 31.6H18.4V37.1Z"
        fill="#FFFFFF"
      />
      <path
        d="M44.5 29.8H51.5V39.8C49.6 40.5 47.2 40.9 44.6 40.9C38.4 40.9 34.2 36.7 34.2 30.4C34.2 24.1 38.5 19.8 44.9 19.8C47.7 19.8 50.1 20.6 51.8 22L49.2 25.2C48 24.2 46.5 23.6 44.8 23.6C41.1 23.6 38.6 26.3 38.6 30.4C38.6 34.5 41.1 37.1 44.9 37.1C46.1 37.1 47.1 36.9 47.8 36.5V33.3H44.5V29.8Z"
        fill="#C6A45B"
      />
      <text
        x="32"
        y="52.5"
        textAnchor="middle"
        fill="#C6A45B"
        fontFamily="Cairo, sans-serif"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="1.4"
      >
        BG1
      </text>
    </svg>
  );
};
