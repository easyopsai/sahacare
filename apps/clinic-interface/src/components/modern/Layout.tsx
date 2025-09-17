import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

interface ContainerProps extends LayoutProps {
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

interface GridProps extends LayoutProps {
  cols?: 1 | 2 | 3 | 4 | 6 | 12;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
}

interface FlexProps extends LayoutProps {
  direction?: 'row' | 'col';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: 'sm' | 'md' | 'lg' | 'xl';
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
  '2xl': 'max-w-7xl',
  full: 'max-w-full'
};

const gridColsClasses = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  12: 'grid-cols-12'
};

const gapClasses = {
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8'
};

const flexDirectionClasses = {
  row: 'flex-row',
  col: 'flex-col'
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

// Container Component
export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'xl',
  className = ''
}) => {
  const maxWidthClass = maxWidthClasses[maxWidth];
  
  return (
    <div className={`mx-auto px-4 sm:px-6 lg:px-8 ${maxWidthClass} ${className}`}>
      {children}
    </div>
  );
};

// Grid Component
export const Grid: React.FC<GridProps> = ({
  children,
  cols = 3,
  gap = 'md',
  className = ''
}) => {
  const colsClass = gridColsClasses[cols];
  const gapClass = gapClasses[gap];
  
  return (
    <div className={`grid ${colsClass} ${gapClass} ${className}`}>
      {children}
    </div>
  );
};

// Flex Component
export const Flex: React.FC<FlexProps> = ({
  children,
  direction = 'row',
  align = 'center',
  justify = 'start',
  gap = 'md',
  className = ''
}) => {
  const directionClass = flexDirectionClasses[direction];
  const alignClass = alignClasses[align];
  const justifyClass = justifyClasses[justify];
  const gapClass = gapClasses[gap];
  
  return (
    <div className={`flex ${directionClass} ${alignClass} ${justifyClass} ${gapClass} ${className}`}>
      {children}
    </div>
  );
};

// Stack Component (vertical flex)
export const Stack: React.FC<LayoutProps & { gap?: 'sm' | 'md' | 'lg' | 'xl' }> = ({
  children,
  gap = 'md',
  className = ''
}) => {
  const gapClass = gapClasses[gap];
  
  return (
    <div className={`flex flex-col ${gapClass} ${className}`}>
      {children}
    </div>
  );
};

export default {
  Container,
  Grid,
  Flex,
  Stack
};