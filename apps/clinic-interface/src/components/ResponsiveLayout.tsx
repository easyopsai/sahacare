import React from 'react';
import { cn } from '../lib/utils';

// Modern responsive breakpoints
export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
  '3xl': 1920,
  '4xl': 2560,
} as const;

// Modern responsive container component
interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
  fluid?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  className,
  fluid = false,
  size = 'lg'
}) => {
  if (fluid) {
    return (
      <div className={cn('w-full px-4 sm:px-6 lg:px-8', className)}>
        {children}
      </div>
    );
  }

  const sizeClasses = {
    xs: 'max-w-xs',
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    '2xl': 'max-w-screen-2xl',
    '3xl': 'max-w-screen-3xl',
    full: 'max-w-full'
  };

  return (
    <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClasses[size], className)}>
      {children}
    </div>
  );
};

// Modern responsive grid component
interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  gap?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  equalHeight?: boolean;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  className,
  cols = { xs: 1, sm: 2, md: 3, lg: 4, xl: 5, '2xl': 6 },
  gap = { xs: 2, sm: 3, md: 4, lg: 6, xl: 8, '2xl': 10 },
  equalHeight = false
}) => {
  const generateGridClasses = () => {
    const classes = ['grid'];
    
    // Generate column classes
    if (cols.xs) classes.push(`grid-cols-${cols.xs}`);
    if (cols.sm) classes.push(`sm:grid-cols-${cols.sm}`);
    if (cols.md) classes.push(`md:grid-cols-${cols.md}`);
    if (cols.lg) classes.push(`lg:grid-cols-${cols.lg}`);
    if (cols.xl) classes.push(`xl:grid-cols-${cols.xl}`);
    if (cols['2xl']) classes.push(`2xl:grid-cols-${cols['2xl']}`);
    
    // Generate gap classes
    if (gap.xs) classes.push(`gap-${gap.xs}`);
    if (gap.sm) classes.push(`sm:gap-${gap.sm}`);
    if (gap.md) classes.push(`md:gap-${gap.md}`);
    if (gap.lg) classes.push(`lg:gap-${gap.lg}`);
    if (gap.xl) classes.push(`xl:gap-${gap.xl}`);
    if (gap['2xl']) classes.push(`2xl:gap-${gap['2xl']}`);
    
    if (equalHeight) classes.push('grid-rows-1');
    
    return classes.join(' ');
  };

  return (
    <div className={cn(generateGridClasses(), className)}>
      {children}
    </div>
  );
};

// Modern responsive flex component
interface ResponsiveFlexProps {
  children: React.ReactNode;
  className?: string;
  direction?: {
    xs?: 'row' | 'col';
    sm?: 'row' | 'col';
    md?: 'row' | 'col';
    lg?: 'row' | 'col';
    xl?: 'row' | 'col';
    '2xl'?: 'row' | 'col';
  };
  wrap?: {
    xs?: boolean;
    sm?: boolean;
    md?: boolean;
    lg?: boolean;
    xl?: boolean;
    '2xl'?: boolean;
  };
  justify?: {
    xs?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
    sm?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
    md?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
    lg?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
    xl?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
    '2xl'?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  };
  align?: {
    xs?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
    sm?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
    md?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
    lg?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
    xl?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
    '2xl'?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  };
  gap?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
}

export const ResponsiveFlex: React.FC<ResponsiveFlexProps> = ({
  children,
  className,
  direction = { xs: 'col', sm: 'row' },
  wrap = { xs: false, sm: true },
  justify = { xs: 'start', sm: 'between' },
  align = { xs: 'start', sm: 'center' },
  gap = { xs: 2, sm: 4, md: 6, lg: 8, xl: 10, '2xl': 12 }
}) => {
  const generateFlexClasses = () => {
    const classes = ['flex'];
    
    // Generate direction classes
    if (direction.xs) classes.push(`flex-${direction.xs}`);
    if (direction.sm) classes.push(`sm:flex-${direction.sm}`);
    if (direction.md) classes.push(`md:flex-${direction.md}`);
    if (direction.lg) classes.push(`lg:flex-${direction.lg}`);
    if (direction.xl) classes.push(`xl:flex-${direction.xl}`);
    if (direction['2xl']) classes.push(`2xl:flex-${direction['2xl']}`);
    
    // Generate wrap classes
    if (wrap.xs) classes.push('flex-wrap');
    if (wrap.sm) classes.push('sm:flex-wrap');
    if (wrap.md) classes.push('md:flex-wrap');
    if (wrap.lg) classes.push('lg:flex-wrap');
    if (wrap.xl) classes.push('xl:flex-wrap');
    if (wrap['2xl']) classes.push('2xl:flex-wrap');
    
    // Generate justify classes
    if (justify.xs) classes.push(`justify-${justify.xs}`);
    if (justify.sm) classes.push(`sm:justify-${justify.sm}`);
    if (justify.md) classes.push(`md:justify-${justify.md}`);
    if (justify.lg) classes.push(`lg:justify-${justify.lg}`);
    if (justify.xl) classes.push(`xl:justify-${justify.xl}`);
    if (justify['2xl']) classes.push(`2xl:justify-${justify['2xl']}`);
    
    // Generate align classes
    if (align.xs) classes.push(`items-${align.xs}`);
    if (align.sm) classes.push(`sm:items-${align.sm}`);
    if (align.md) classes.push(`md:items-${align.md}`);
    if (align.lg) classes.push(`lg:items-${align.lg}`);
    if (align.xl) classes.push(`xl:items-${align.xl}`);
    if (align['2xl']) classes.push(`2xl:items-${align['2xl']}`);
    
    // Generate gap classes
    if (gap.xs) classes.push(`gap-${gap.xs}`);
    if (gap.sm) classes.push(`sm:gap-${gap.sm}`);
    if (gap.md) classes.push(`md:gap-${gap.md}`);
    if (gap.lg) classes.push(`lg:gap-${gap.lg}`);
    if (gap.xl) classes.push(`xl:gap-${gap.xl}`);
    if (gap['2xl']) classes.push(`2xl:gap-${gap['2xl']}`);
    
    return classes.join(' ');
  };

  return (
    <div className={cn(generateFlexClasses(), className)}>
      {children}
    </div>
  );
};

// Modern responsive stack component
interface ResponsiveStackProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'horizontal' | 'vertical';
  spacing?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  align?: {
    xs?: 'start' | 'center' | 'end' | 'stretch';
    sm?: 'start' | 'center' | 'end' | 'stretch';
    md?: 'start' | 'center' | 'end' | 'stretch';
    lg?: 'start' | 'center' | 'end' | 'stretch';
    xl?: 'start' | 'center' | 'end' | 'stretch';
    '2xl'?: 'start' | 'center' | 'end' | 'stretch';
  };
  justify?: {
    xs?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
    sm?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
    md?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
    lg?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
    xl?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
    '2xl'?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  };
  wrap?: boolean;
}

export const ResponsiveStack: React.FC<ResponsiveStackProps> = ({
  children,
  className,
  direction = 'vertical',
  spacing = { xs: 2, sm: 3, md: 4, lg: 6, xl: 8, '2xl': 10 },
  align = { xs: 'start', sm: 'center' },
  justify = { xs: 'start', sm: 'start' },
  wrap = false
}) => {
  const generateStackClasses = () => {
    const classes = ['flex'];
    
    // Generate direction classes
    if (direction === 'horizontal') {
      classes.push('flex-row');
      // Generate horizontal spacing
      if (spacing.xs) classes.push(`space-x-${spacing.xs}`);
      if (spacing.sm) classes.push(`sm:space-x-${spacing.sm}`);
      if (spacing.md) classes.push(`md:space-x-${spacing.md}`);
      if (spacing.lg) classes.push(`lg:space-x-${spacing.lg}`);
      if (spacing.xl) classes.push(`xl:space-x-${spacing.xl}`);
      if (spacing['2xl']) classes.push(`2xl:space-x-${spacing['2xl']}`);
    } else {
      classes.push('flex-col');
      // Generate vertical spacing
      if (spacing.xs) classes.push(`space-y-${spacing.xs}`);
      if (spacing.sm) classes.push(`sm:space-y-${spacing.sm}`);
      if (spacing.md) classes.push(`md:space-y-${spacing.md}`);
      if (spacing.lg) classes.push(`lg:space-y-${spacing.lg}`);
      if (spacing.xl) classes.push(`xl:space-y-${spacing.xl}`);
      if (spacing['2xl']) classes.push(`2xl:space-y-${spacing['2xl']}`);
    }
    
    // Generate align classes
    if (align.xs) classes.push(`items-${align.xs}`);
    if (align.sm) classes.push(`sm:items-${align.sm}`);
    if (align.md) classes.push(`md:items-${align.md}`);
    if (align.lg) classes.push(`lg:items-${align.lg}`);
    if (align.xl) classes.push(`xl:items-${align.xl}`);
    if (align['2xl']) classes.push(`2xl:items-${align['2xl']}`);
    
    // Generate justify classes
    if (justify.xs) classes.push(`justify-${justify.xs}`);
    if (justify.sm) classes.push(`sm:justify-${justify.sm}`);
    if (justify.md) classes.push(`md:justify-${justify.md}`);
    if (justify.lg) classes.push(`lg:justify-${justify.lg}`);
    if (justify.xl) classes.push(`xl:justify-${justify.xl}`);
    if (justify['2xl']) classes.push(`2xl:justify-${justify['2xl']}`);
    
    if (wrap) classes.push('flex-wrap');
    
    return classes.join(' ');
  };

  return (
    <div className={cn(generateStackClasses(), className)}>
      {children}
    </div>
  );
};

// Modern responsive spacing component
interface ResponsiveSpacingProps {
  className?: string;
  padding?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  margin?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  children?: React.ReactNode;
}

export const ResponsiveSpacing: React.FC<ResponsiveSpacingProps> = ({
  className,
  padding,
  margin,
  children
}) => {
  const generateSpacingClasses = () => {
    const classes = [];
    
    // Generate padding classes
    if (padding) {
      if (padding.xs) classes.push(`p-${padding.xs}`);
      if (padding.sm) classes.push(`sm:p-${padding.sm}`);
      if (padding.md) classes.push(`md:p-${padding.md}`);
      if (padding.lg) classes.push(`lg:p-${padding.lg}`);
      if (padding.xl) classes.push(`xl:p-${padding.xl}`);
      if (padding['2xl']) classes.push(`2xl:p-${padding['2xl']}`);
    }
    
    // Generate margin classes
    if (margin) {
      if (margin.xs) classes.push(`m-${margin.xs}`);
      if (margin.sm) classes.push(`sm:m-${margin.sm}`);
      if (margin.md) classes.push(`md:m-${margin.md}`);
      if (margin.lg) classes.push(`lg:m-${margin.lg}`);
      if (margin.xl) classes.push(`xl:m-${margin.xl}`);
      if (margin['2xl']) classes.push(`2xl:m-${margin['2xl']}`);
    }
    
    return classes.join(' ');
  };

  return (
    <div className={cn(generateSpacingClasses(), className)}>
      {children}
    </div>
  );
};

// Modern responsive visibility component
interface ResponsiveVisibilityProps {
  children: React.ReactNode;
  className?: string;
  show?: {
    xs?: boolean;
    sm?: boolean;
    md?: boolean;
    lg?: boolean;
    xl?: boolean;
    '2xl'?: boolean;
  };
  hide?: {
    xs?: boolean;
    sm?: boolean;
    md?: boolean;
    lg?: boolean;
    xl?: boolean;
    '2xl'?: boolean;
  };
}

export const ResponsiveVisibility: React.FC<ResponsiveVisibilityProps> = ({
  children,
  className,
  show = { xs: true, sm: true, md: true, lg: true, xl: true, '2xl': true },
  hide = { xs: false, sm: false, md: false, lg: false, xl: false, '2xl': false }
}) => {
  const generateVisibilityClasses = () => {
    const classes = [];
    
    // Generate show classes
    if (!show.xs) classes.push('hidden');
    if (show.sm) classes.push('sm:block');
    if (show.md) classes.push('md:block');
    if (show.lg) classes.push('lg:block');
    if (show.xl) classes.push('xl:block');
    if (show['2xl']) classes.push('2xl:block');
    
    // Generate hide classes
    if (hide.xs) classes.push('hidden');
    if (hide.sm) classes.push('sm:hidden');
    if (hide.md) classes.push('md:hidden');
    if (hide.lg) classes.push('lg:hidden');
    if (hide.xl) classes.push('xl:hidden');
    if (hide['2xl']) classes.push('2xl:hidden');
    
    return classes.join(' ');
  };

  return (
    <div className={cn(generateVisibilityClasses(), className)}>
      {children}
    </div>
  );
};

// Modern responsive text component
interface ResponsiveTextProps {
  children: React.ReactNode;
  className?: string;
  size?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  weight?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  align?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
}

export const ResponsiveText: React.FC<ResponsiveTextProps> = ({
  children,
  className,
  size = { xs: 'sm', sm: 'base', md: 'lg', lg: 'xl', xl: '2xl', '2xl': '3xl' },
  weight = { xs: 'normal', sm: 'normal', md: 'medium', lg: 'semibold', xl: 'bold', '2xl': 'bold' },
  align = { xs: 'left', sm: 'left', md: 'center', lg: 'center', xl: 'center', '2xl': 'center' }
}) => {
  const generateTextClasses = () => {
    const classes = [];
    
    // Generate size classes
    if (size.xs) classes.push(`text-${size.xs}`);
    if (size.sm) classes.push(`sm:text-${size.sm}`);
    if (size.md) classes.push(`md:text-${size.md}`);
    if (size.lg) classes.push(`lg:text-${size.lg}`);
    if (size.xl) classes.push(`xl:text-${size.xl}`);
    if (size['2xl']) classes.push(`2xl:text-${size['2xl']}`);
    
    // Generate weight classes
    if (weight.xs) classes.push(`font-${weight.xs}`);
    if (weight.sm) classes.push(`sm:font-${weight.sm}`);
    if (weight.md) classes.push(`md:font-${weight.md}`);
    if (weight.lg) classes.push(`lg:font-${weight.lg}`);
    if (weight.xl) classes.push(`xl:font-${weight.xl}`);
    if (weight['2xl']) classes.push(`2xl:font-${weight['2xl']}`);
    
    // Generate align classes
    if (align.xs) classes.push(`text-${align.xs}`);
    if (align.sm) classes.push(`sm:text-${align.sm}`);
    if (align.md) classes.push(`md:text-${align.md}`);
    if (align.lg) classes.push(`lg:text-${align.lg}`);
    if (align.xl) classes.push(`xl:text-${align.xl}`);
    if (align['2xl']) classes.push(`2xl:text-${align['2xl']}`);
    
    return classes.join(' ');
  };

  return (
    <span className={cn(generateTextClasses(), className)}>
      {children}
    </span>
  );
};

// Modern responsive image component
interface ResponsiveImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  aspectRatio?: 'square' | 'video' | 'portrait' | 'auto';
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  loading?: 'lazy' | 'eager';
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  className,
  sizes = { xs: '100vw', sm: '100vw', md: '100vw', lg: '100vw', xl: '100vw', '2xl': '100vw' },
  aspectRatio = 'auto',
  objectFit = 'cover',
  loading = 'lazy'
}) => {
  const generateImageClasses = () => {
    const classes = ['w-full', 'h-full'];
    
    if (aspectRatio !== 'auto') {
      classes.push(`aspect-${aspectRatio}`);
    }
    
    if (objectFit !== 'fill') {
      classes.push(`object-${objectFit}`);
    }
    
    return classes.join(' ');
  };

  const generateSizes = () => {
    const sizeStrings = [];
    if (sizes.xs) sizeStrings.push(`(max-width: 640px) ${sizes.xs}`);
    if (sizes.sm) sizeStrings.push(`(min-width: 641px) and (max-width: 768px) ${sizes.sm}`);
    if (sizes.md) sizeStrings.push(`(min-width: 769px) and (max-width: 1024px) ${sizes.md}`);
    if (sizes.lg) sizeStrings.push(`(min-width: 1025px) and (max-width: 1280px) ${sizes.lg}`);
    if (sizes.xl) sizeStrings.push(`(min-width: 1281px) and (max-width: 1536px) ${sizes.xl}`);
    if (sizes['2xl']) sizeStrings.push(`(min-width: 1537px) ${sizes['2xl']}`);
    
    return sizeStrings.join(', ');
  };

  return (
    <img
      src={src}
      alt={alt}
      className={cn(generateImageClasses(), className)}
      sizes={generateSizes()}
      loading={loading}
    />
  );
};

// Hook for responsive design
export const useResponsive = () => {
  const [windowSize, setWindowSize] = React.useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getBreakpoint = () => {
    const { width } = windowSize;
    if (width >= breakpoints['2xl']) return '2xl';
    if (width >= breakpoints.xl) return 'xl';
    if (width >= breakpoints.lg) return 'lg';
    if (width >= breakpoints.md) return 'md';
    if (width >= breakpoints.sm) return 'sm';
    return 'xs';
  };

  const isMobile = () => windowSize.width < breakpoints.md;
  const isTablet = () => windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg;
  const isDesktop = () => windowSize.width >= breakpoints.lg;
  const isLargeDesktop = () => windowSize.width >= breakpoints.xl;

  return {
    windowSize,
    breakpoint: getBreakpoint(),
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    breakpoints,
  };
};

export default ResponsiveContainer;