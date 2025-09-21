import React from 'react';
import { cn } from '../lib/utils';

// Modern typography scale
export const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
    serif: ['Georgia', 'Cambria', 'Times New Roman', 'Times', 'serif'],
    mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
  },
  fontSize: {
    '3xs': ['0.625rem', { lineHeight: '0.75rem' }],    // 10px
    '2xs': ['0.75rem', { lineHeight: '1rem' }],         // 12px
    xs: ['0.875rem', { lineHeight: '1.25rem' }],       // 14px
    sm: ['1rem', { lineHeight: '1.5rem' }],            // 16px
    base: ['1.125rem', { lineHeight: '1.75rem' }],      // 18px
    lg: ['1.25rem', { lineHeight: '1.75rem' }],         // 20px
    xl: ['1.5rem', { lineHeight: '2rem' }],             // 24px
    '2xl': ['1.875rem', { lineHeight: '2.25rem' }],     // 30px
    '3xl': ['2.25rem', { lineHeight: '2.5rem' }],       // 36px
    '4xl': ['3rem', { lineHeight: '3.5rem' }],           // 48px
    '5xl': ['3.75rem', { lineHeight: '4rem' }],          // 60px
    '6xl': ['4.5rem', { lineHeight: '5rem' }],          // 72px
    '7xl': ['6rem', { lineHeight: '6.5rem' }],           // 96px
    '8xl': ['8rem', { lineHeight: '8.5rem' }],          // 128px
  },
  fontWeight: {
    thin: '100',
    extralight: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },
  letterSpacing: {
    tightest: '-0.075em',
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },
  lineHeight: {
    none: '1',
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  },
} as const;

// Modern typography components
interface TypographyProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'heading' | 'body' | 'caption' | 'label' | 'code' | 'blockquote' | 'link';
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  transform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  spacing?: keyof typeof typography.letterSpacing;
  lineHeight?: keyof typeof typography.lineHeight;
  truncate?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  mono?: boolean;
  serif?: boolean;
}

export const Typography: React.FC<TypographyProps> = ({
  children,
  className,
  variant = 'body',
  size,
  weight,
  color = 'text-gray-900',
  align = 'left',
  transform = 'none',
  spacing,
  lineHeight,
  truncate = false,
  italic = false,
  underline = false,
  strikethrough = false,
  mono = false,
  serif = false,
}) => {
  const getVariantDefaults = () => {
    switch (variant) {
      case 'heading':
        return {
          size: size || 'xl',
          weight: weight || 'bold',
          lineHeight: lineHeight || 'tight',
        };
      case 'body':
        return {
          size: size || 'base',
          weight: weight || 'normal',
          lineHeight: lineHeight || 'normal',
        };
      case 'caption':
        return {
          size: size || 'xs',
          weight: weight || 'normal',
          lineHeight: lineHeight || 'normal',
        };
      case 'label':
        return {
          size: size || 'sm',
          weight: weight || 'medium',
          lineHeight: lineHeight || 'normal',
        };
      case 'code':
        return {
          size: size || 'sm',
          weight: weight || 'normal',
          lineHeight: lineHeight || 'normal',
        };
      case 'blockquote':
        return {
          size: size || 'lg',
          weight: weight || 'normal',
          lineHeight: lineHeight || 'relaxed',
        };
      case 'link':
        return {
          size: size || 'base',
          weight: weight || 'medium',
          lineHeight: lineHeight || 'normal',
        };
      default:
        return {
          size: size || 'base',
          weight: weight || 'normal',
          lineHeight: lineHeight || 'normal',
        };
    }
  };

  const defaults = getVariantDefaults();
  const finalSize = size || defaults.size;
  const finalWeight = weight || defaults.weight;
  const finalLineHeight = lineHeight || defaults.lineHeight;

  const generateClasses = () => {
    const classes = [
      color,
      `text-${align}`,
      `text-${finalSize}`,
      `font-${finalWeight}`,
      `leading-${finalLineHeight}`,
      `text-${transform}`,
    ];

    if (spacing) classes.push(`tracking-${spacing}`);
    if (truncate) classes.push('truncate');
    if (italic) classes.push('italic');
    if (underline) classes.push('underline');
    if (strikethrough) classes.push('line-through');
    if (mono) classes.push('font-mono');
    if (serif) classes.push('font-serif');

    return classes.join(' ');
  };

  const Component = variant === 'heading' ? 'h1' : 
                   variant === 'blockquote' ? 'blockquote' : 
                   variant === 'code' ? 'code' : 
                   variant === 'link' ? 'a' : 'span';

  return (
    <Component className={cn(generateClasses(), className)}>
      {children}
    </Component>
  );
};

// Modern heading component
interface HeadingProps {
  children: React.ReactNode;
  className?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  align?: 'left' | 'center' | 'right';
  transform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  spacing?: keyof typeof typography.letterSpacing;
  underline?: boolean;
}

export const Heading: React.FC<HeadingProps> = ({
  children,
  className,
  level = 1,
  size,
  weight,
  color = 'text-gray-900',
  align = 'left',
  transform = 'none',
  spacing,
  underline = false,
}) => {
  const getHeadingDefaults = () => {
    switch (level) {
      case 1:
        return {
          size: size || '4xl',
          weight: weight || 'bold',
        };
      case 2:
        return {
          size: size || '3xl',
          weight: weight || 'bold',
        };
      case 3:
        return {
          size: size || '2xl',
          weight: weight || 'semibold',
        };
      case 4:
        return {
          size: size || 'xl',
          weight: weight || 'semibold',
        };
      case 5:
        return {
          size: size || 'lg',
          weight: weight || 'semibold',
        };
      case 6:
        return {
          size: size || 'base',
          weight: weight || 'semibold',
        };
      default:
        return {
          size: size || '4xl',
          weight: weight || 'bold',
        };
    }
  };

  const defaults = getHeadingDefaults();
  const finalSize = size || defaults.size;
  const finalWeight = weight || defaults.weight;

  const generateClasses = () => {
    const classes = [
      color,
      `text-${align}`,
      `text-${finalSize}`,
      `font-${finalWeight}`,
      `leading-tight`,
      `text-${transform}`,
    ];

    if (spacing) classes.push(`tracking-${spacing}`);
    if (underline) classes.push('underline');

    return classes.join(' ');
  };

  const Component = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    <Component className={cn(generateClasses(), className)}>
      {children}
    </Component>
  );
};

// Modern text component
interface TextProps {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  transform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  spacing?: keyof typeof typography.letterSpacing;
  lineHeight?: keyof typeof typography.lineHeight;
  truncate?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  mono?: boolean;
  serif?: boolean;
}

export const Text: React.FC<TextProps> = ({
  children,
  className,
  size = 'base',
  weight = 'normal',
  color = 'text-gray-700',
  align = 'left',
  transform = 'none',
  spacing,
  lineHeight = 'normal',
  truncate = false,
  italic = false,
  underline = false,
  strikethrough = false,
  mono = false,
  serif = false,
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${align}`,
      `text-${size}`,
      `font-${weight}`,
      `leading-${lineHeight}`,
      `text-${transform}`,
    ];

    if (spacing) classes.push(`tracking-${spacing}`);
    if (truncate) classes.push('truncate');
    if (italic) classes.push('italic');
    if (underline) classes.push('underline');
    if (strikethrough) classes.push('line-through');
    if (mono) classes.push('font-mono');
    if (serif) classes.push('font-serif');

    return classes.join(' ');
  };

  return (
    <p className={cn(generateClasses(), className)}>
      {children}
    </p>
  );
};

// Modern label component
interface LabelProps {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  required?: boolean;
  disabled?: boolean;
  htmlFor?: string;
}

export const Label: React.FC<LabelProps> = ({
  children,
  className,
  size = 'sm',
  weight = 'medium',
  color = 'text-gray-700',
  required = false,
  disabled = false,
  htmlFor,
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${size}`,
      `font-${weight}`,
      'leading-normal',
      'block',
    ];

    if (disabled) classes.push('text-gray-400 cursor-not-allowed');

    return classes.join(' ');
  };

  return (
    <label className={cn(generateClasses(), className)} htmlFor={htmlFor}>
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

// Modern caption component
interface CaptionProps {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export const Caption: React.FC<CaptionProps> = ({
  children,
  className,
  size = 'xs',
  weight = 'normal',
  color = 'text-gray-500',
  align = 'left',
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${align}`,
      `text-${size}`,
      `font-${weight}`,
      'leading-normal',
    ];

    return classes.join(' ');
  };

  return (
    <span className={cn(generateClasses(), className)}>
      {children}
    </span>
  );
};

// Modern code component
interface CodeProps {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  inline?: boolean;
}

export const Code: React.FC<CodeProps> = ({
  children,
  className,
  size = 'sm',
  weight = 'normal',
  color = 'text-gray-800',
  inline = true,
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${size}`,
      `font-${weight}`,
      'font-mono',
      'bg-gray-100',
      'px-1',
      'py-0.5',
      'rounded',
    ];

    if (!inline) {
      classes.push('block', 'p-4', 'bg-gray-50', 'border', 'border-gray-200', 'rounded-lg');
    }

    return classes.join(' ');
  };

  const Component = inline ? 'code' : 'pre';

  return (
    <Component className={cn(generateClasses(), className)}>
      {children}
    </Component>
  );
};

// Modern blockquote component
interface BlockquoteProps {
  children: React.ReactNode;
  className?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  cite?: string;
}

export const Blockquote: React.FC<BlockquoteProps> = ({
  children,
  className,
  size = 'lg',
  weight = 'normal',
  color = 'text-gray-700',
  cite,
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${size}`,
      `font-${weight}`,
      'leading-relaxed',
      'border-l-4',
      'border-gray-300',
      'pl-4',
      'italic',
    ];

    return classes.join(' ');
  };

  return (
    <blockquote className={cn(generateClasses(), className)}>
      <p>{children}</p>
      {cite && (
        <cite className="block mt-2 text-sm text-gray-500 not-italic">
          — {cite}
        </cite>
      )}
    </blockquote>
  );
};

// Modern link component
interface LinkProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  size?: keyof typeof typography.fontSize;
  weight?: keyof typeof typography.fontWeight;
  color?: string;
  hoverColor?: string;
  underline?: 'always' | 'hover' | 'never';
  external?: boolean;
  onClick?: () => void;
}

export const Link: React.FC<LinkProps> = ({
  children,
  className,
  href,
  size = 'base',
  weight = 'medium',
  color = 'text-blue-600',
  hoverColor = 'text-blue-800',
  underline = 'hover',
  external = false,
  onClick,
}) => {
  const generateClasses = () => {
    const classes = [
      color,
      `text-${size}`,
      `font-${weight}`,
      'leading-normal',
      'inline-flex',
      'items-center',
      'transition-colors',
      'duration-200',
      `hover:${hoverColor}`,
    ];

    if (underline === 'always') classes.push('underline');
    if (underline === 'hover') classes.push('hover:underline');
    if (underline === 'never') classes.push('no-underline');

    return classes.join(' ');
  };

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <a
      href={href}
      className={cn(generateClasses(), className)}
      onClick={handleClick}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
    >
      {children}
      {external && (
        <span className="ml-1 text-xs">↗</span>
      )}
    </a>
  );
};

// Export all components
export const ModernTypography = {
  Typography,
  Heading,
  Text,
  Label,
  Caption,
  Code,
  Blockquote,
  Link,
  typography,
};

export default ModernTypography;