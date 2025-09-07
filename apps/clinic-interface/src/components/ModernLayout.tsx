import React, { ReactNode } from 'react';
import { cn } from '../lib/utils';

interface ModernLayoutProps {
  children: ReactNode;
  className?: string;
  sidebar?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
}

interface ModernContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

interface ModernGridProps {
  children: ReactNode;
  className?: string;
  cols?: 1 | 2 | 3 | 4 | 5 | 6 | 12;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
  responsive?: boolean;
}

interface ModernCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  hover?: boolean;
  clickable?: boolean;
  onClick?: () => void;
}

// Modern Layout Component
export const ModernLayout: React.FC<ModernLayoutProps> = ({
  children,
  className,
  sidebar,
  header,
  footer
}) => {
  return (
    <div className={cn('min-h-screen bg-gray-50', className)}>
      {header && (
        <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
          {header}
        </header>
      )}
      
      <div className="flex">
        {sidebar && (
          <aside className="hidden lg:block w-64 bg-white border-r border-gray-200 shadow-sm">
            {sidebar}
          </aside>
        )}
        
        <main className="flex-1">
          <div className="p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
      
      {footer && (
        <footer className="bg-white border-t border-gray-200 shadow-sm">
          {footer}
        </footer>
      )}
    </div>
  );
};

// Modern Container Component
export const ModernContainer: React.FC<ModernContainerProps> = ({
  children,
  className,
  size = 'lg'
}) => {
  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full'
  };

  return (
    <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', sizeClasses[size], className)}>
      {children}
    </div>
  );
};

// Modern Grid Component
export const ModernGrid: React.FC<ModernGridProps> = ({
  children,
  className,
  cols = 1,
  gap = 'md',
  responsive = true
}) => {
  const colsClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    12: 'grid-cols-12'
  };

  const gapClasses = {
    sm: 'gap-2 sm:gap-3',
    md: 'gap-4 sm:gap-6',
    lg: 'gap-6 sm:gap-8',
    xl: 'gap-8 sm:gap-12'
  };

  const responsiveClasses = responsive ? {
    1: 'sm:grid-cols-1',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
    5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
    12: 'sm:grid-cols-6 lg:grid-cols-12'
  } : {};

  return (
    <div className={cn(
      'grid',
      colsClasses[cols],
      gapClasses[gap],
      responsive && responsiveClasses[cols],
      className
    )}>
      {children}
    </div>
  );
};

// Modern Card Component
export const ModernCard: React.FC<ModernCardProps> = ({
  children,
  className,
  variant = 'default',
  padding = 'md',
  rounded = 'lg',
  hover = false,
  clickable = false,
  onClick
}) => {
  const variantClasses = {
    default: 'bg-white border border-gray-200',
    elevated: 'bg-white border border-gray-200 shadow-lg',
    outlined: 'bg-transparent border-2 border-gray-300',
    glass: 'bg-white/80 backdrop-blur-md border border-white/20 shadow-lg'
  };

  const paddingClasses = {
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8',
    xl: 'p-8 sm:p-12'
  };

  const roundedClasses = {
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full'
  };

  const hoverClasses = hover ? 'hover:shadow-lg hover:scale-[1.02] transition-all duration-200' : '';
  const clickableClasses = clickable ? 'cursor-pointer' : '';

  return (
    <div
      className={cn(
        variantClasses[variant],
        paddingClasses[padding],
        roundedClasses[rounded],
        hoverClasses,
        clickableClasses,
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

// Modern Section Component
interface ModernSectionProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  divider?: boolean;
}

export const ModernSection: React.FC<ModernSectionProps> = ({
  children,
  className,
  title,
  subtitle,
  action,
  divider = false
}) => {
  return (
    <section className={cn('mb-8', className)}>
      {(title || subtitle || action) && (
        <div className="flex items-center justify-between mb-6">
          <div>
            {title && (
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{title}</h2>
            )}
            {subtitle && (
              <p className="text-gray-600">{subtitle}</p>
            )}
          </div>
          {action && (
            <div>{action}</div>
          )}
        </div>
      )}
      
      {divider && (
        <div className="border-b border-gray-200 mb-6"></div>
      )}
      
      {children}
    </section>
  );
};

// Modern Stack Component
interface ModernStackProps {
  children: ReactNode;
  className?: string;
  direction?: 'horizontal' | 'vertical';
  spacing?: 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
}

export const ModernStack: React.FC<ModernStackProps> = ({
  children,
  className,
  direction = 'vertical',
  spacing = 'md',
  align = 'start',
  justify = 'start',
  wrap = false
}) => {
  const directionClasses = {
    horizontal: 'flex-row',
    vertical: 'flex-col'
  };

  const spacingClasses = {
    horizontal: {
      sm: 'space-x-2',
      md: 'space-x-4',
      lg: 'space-x-6',
      xl: 'space-x-8'
    },
    vertical: {
      sm: 'space-y-2',
      md: 'space-y-4',
      lg: 'space-y-6',
      xl: 'space-y-8'
    }
  };

  const alignClasses = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch'
  };

  const justifyClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
    around: 'justify-around',
    evenly: 'justify-evenly'
  };

  return (
    <div className={cn(
      'flex',
      directionClasses[direction],
      spacingClasses[direction][spacing],
      alignClasses[align],
      justifyClasses[justify],
      wrap && 'flex-wrap',
      className
    )}>
      {children}
    </div>
  );
};

// Modern Flex Component
interface ModernFlexProps {
  children: ReactNode;
  className?: string;
  direction?: 'row' | 'col' | 'row-reverse' | 'col-reverse';
  wrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  justify?: 'start' | 'end' | 'center' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'end' | 'center' | 'baseline' | 'stretch';
  gap?: number;
}

export const ModernFlex: React.FC<ModernFlexProps> = ({
  children,
  className,
  direction = 'row',
  wrap = 'nowrap',
  justify = 'start',
  align = 'start',
  gap = 0
}) => {
  return (
    <div className={cn(
      'flex',
      `flex-${direction}`,
      `flex-${wrap}`,
      `justify-${justify}`,
      `items-${align}`,
      gap > 0 && `gap-${gap}`,
      className
    )}>
      {children}
    </div>
  );
};

export default ModernLayout;