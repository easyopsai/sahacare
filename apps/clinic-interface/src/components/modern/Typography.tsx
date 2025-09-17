import React from 'react';

interface TypographyProps {
  children: React.ReactNode;
  className?: string;
}

// Display Text
export const Display: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h1 className={`text-5xl font-extrabold tracking-tight text-slate-900 leading-none ${className}`}>
    {children}
  </h1>
);

// Headings
export const H1: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h1 className={`text-4xl font-bold tracking-tight text-slate-900 leading-tight ${className}`}>
    {children}
  </h1>
);

export const H2: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h2 className={`text-3xl font-semibold text-slate-800 leading-snug ${className}`}>
    {children}
  </h2>
);

export const H3: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h3 className={`text-2xl font-semibold text-slate-800 leading-normal ${className}`}>
    {children}
  </h3>
);

export const H4: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <h4 className={`text-xl font-semibold text-slate-800 leading-normal ${className}`}>
    {children}
  </h4>
);

// Body Text
export const BodyLarge: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`text-lg text-slate-700 leading-relaxed ${className}`}>
    {children}
  </p>
);

export const Body: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`text-base text-slate-600 leading-relaxed ${className}`}>
    {children}
  </p>
);

export const BodySmall: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`text-sm text-slate-600 leading-relaxed tracking-wide ${className}`}>
    {children}
  </p>
);

export const Caption: React.FC<TypographyProps> = ({ children, className = '' }) => (
  <p className={`text-xs font-medium text-slate-500 uppercase tracking-wide ${className}`}>
    {children}
  </p>
);

// Exports
export default {
  Display,
  H1,
  H2,
  H3,
  H4,
  BodyLarge,
  Body,
  BodySmall,
  Caption
};