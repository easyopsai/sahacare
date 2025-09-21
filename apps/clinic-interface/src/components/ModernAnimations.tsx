import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../lib/utils';

// Modern animation types
export type AnimationType = 
  | 'fadeIn'
  | 'fadeOut'
  | 'slideUp'
  | 'slideDown'
  | 'slideLeft'
  | 'slideRight'
  | 'scaleIn'
  | 'scaleOut'
  | 'bounce'
  | 'pulse'
  | 'shake'
  | 'spin'
  | 'ping'
  | 'flip'
  | 'glow'
  | 'float';

export type EasingType = 
  | 'linear'
  | 'ease'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'bounce'
  | 'elastic'
  | 'back';

// Modern animation component
interface AnimationProps {
  children: React.ReactNode;
  className?: string;
  type: AnimationType;
  duration?: number;
  delay?: number;
  easing?: EasingType;
  repeat?: number;
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
  fillMode?: 'none' | 'forwards' | 'backwards' | 'both';
  playState?: 'running' | 'paused';
  trigger?: 'onMount' | 'onHover' | 'onClick' | 'onScroll';
  onComplete?: () => void;
}

export const Animation: React.FC<AnimationProps> = ({
  children,
  className,
  type,
  duration = 300,
  delay = 0,
  easing = 'easeOut',
  repeat = 1,
  direction = 'normal',
  fillMode = 'both',
  playState = 'running',
  trigger = 'onMount',
  onComplete,
}) => {
  const [isAnimating, setIsAnimating] = useState(trigger === 'onMount');
  const [hasTriggered, setHasTriggered] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  const getAnimationKeyframes = (): Keyframe[] => {
    switch (type) {
      case 'fadeIn':
        return [
          { opacity: 0 },
          { opacity: 1 }
        ];
      case 'fadeOut':
        return [
          { opacity: 1 },
          { opacity: 0 }
        ];
      case 'slideUp':
        return [
          { transform: 'translateY(20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ];
      case 'slideDown':
        return [
          { transform: 'translateY(-20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ];
      case 'slideLeft':
        return [
          { transform: 'translateX(20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ];
      case 'slideRight':
        return [
          { transform: 'translateX(-20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ];
      case 'scaleIn':
        return [
          { transform: 'scale(0.8)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 }
        ];
      case 'scaleOut':
        return [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(0.8)', opacity: 0 }
        ];
      case 'bounce':
        return [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-20px)' },
          { transform: 'translateY(0)' }
        ];
      case 'pulse':
        return [
          { transform: 'scale(1)' },
          { transform: 'scale(1.05)' },
          { transform: 'scale(1)' }
        ];
      case 'shake':
        return [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-10px)' },
          { transform: 'translateX(10px)' },
          { transform: 'translateX(0)' }
        ];
      case 'spin':
        return [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(360deg)' }
        ];
      case 'ping':
        return [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(1.5)', opacity: 0 }
        ];
      case 'flip':
        return [
          { transform: 'rotateY(0deg)' },
          { transform: 'rotateY(180deg)' }
        ];
      case 'glow':
        return [
          { boxShadow: '0 0 0 0 rgba(59, 130, 246, 0.5)' },
          { boxShadow: '0 0 20px 10px rgba(59, 130, 246, 0)' }
        ];
      case 'float':
        return [
          { transform: 'translateY(0px)' },
          { transform: 'translateY(-10px)' },
          { transform: 'translateY(0px)' }
        ];
      default:
        return [];
    }
  };

  const getEasingFunction = (): string => {
    switch (easing) {
      case 'linear': return 'linear';
      case 'ease': return 'ease';
      case 'easeIn': return 'ease-in';
      case 'easeOut': return 'ease-out';
      case 'easeInOut': return 'ease-in-out';
      case 'bounce': return 'cubic-bezier(0.68, -0.55, 0.265, 1.55)';
      case 'elastic': return 'cubic-bezier(0.68, -0.6, 0.32, 1.6)';
      case 'back': return 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      default: return 'ease-out';
    }
  };

  useEffect(() => {
    if (!elementRef.current || !isAnimating) return;

    const element = elementRef.current;
    const keyframes = getAnimationKeyframes();
    const easingFunction = getEasingFunction();

    const animation = element.animate(keyframes, {
      duration,
      delay,
      easing: easingFunction,
      iterations: repeat,
      direction,
      fill: fillMode,
    });

    animation.playState = playState;

    animation.onfinish = () => {
      if (onComplete) onComplete();
      if (repeat === 1) setIsAnimating(false);
    };

    return () => {
      animation.cancel();
    };
  }, [isAnimating, duration, delay, easing, repeat, direction, fillMode, playState, type, onComplete]);

  const handleTrigger = () => {
    if (!hasTriggered || repeat > 1) {
      setIsAnimating(true);
      setHasTriggered(true);
    }
  };

  const eventHandlers = {
    onMouseEnter: trigger === 'onHover' ? handleTrigger : undefined,
    onClick: trigger === 'onClick' ? handleTrigger : undefined,
  };

  return (
    <div
      ref={elementRef as any}
      className={cn('inline-block', className)}
      {...eventHandlers}
    >
      {children}
    </div>
  );
};

// Modern transition component
interface TransitionProps {
  children: React.ReactNode;
  className?: string;
  in: boolean;
  duration?: number;
  delay?: number;
  easing?: EasingType;
  enter?: AnimationType;
  exit?: AnimationType;
  unmountOnExit?: boolean;
  onEnter?: () => void;
  onEntered?: () => void;
  onExit?: () => void;
  onExited?: () => void;
}

export const Transition: React.FC<TransitionProps> = ({
  children,
  className,
  in: show,
  duration = 300,
  delay = 0,
  easing = 'easeOut',
  enter = 'fadeIn',
  exit = 'fadeOut',
  unmountOnExit = false,
  onEnter,
  onEntered,
  onExit,
  onExited,
}) => {
  const [isMounted, setIsMounted] = useState(show);
  const [isAnimating, setIsAnimating] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (show && !isMounted) {
      setIsMounted(true);
    }
  }, [show, isMounted]);

  useEffect(() => {
    if (!elementRef.current) return;

    const element = elementRef.current;
    const animationType = show ? enter : exit;
    const keyframes = getAnimationKeyframes(animationType);
    const easingFunction = getEasingFunction(easing);

    if (show !== isAnimating) {
      setIsAnimating(show);
      
      if (show) {
        if (onEnter) onEnter();
      } else {
        if (onExit) onExit();
      }

      const animation = element.animate(keyframes, {
        duration,
        delay,
        easing: easingFunction,
        fill: 'both',
      });

      animation.onfinish = () => {
        if (show) {
          if (onEntered) onEntered();
        } else {
          if (onExited) onExited();
          if (unmountOnExit) {
            setIsMounted(false);
          }
        }
      };
    }
  }, [show, isAnimating, duration, delay, easing, enter, exit, unmountOnExit, onEnter, onEntered, onExit, onExited]);

  const getAnimationKeyframes = (type: AnimationType): Keyframe[] => {
    switch (type) {
      case 'fadeIn':
        return [
          { opacity: 0 },
          { opacity: 1 }
        ];
      case 'fadeOut':
        return [
          { opacity: 1 },
          { opacity: 0 }
        ];
      case 'slideUp':
        return [
          { transform: 'translateY(20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ];
      case 'slideDown':
        return [
          { transform: 'translateY(-20px)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 }
        ];
      case 'slideLeft':
        return [
          { transform: 'translateX(20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ];
      case 'slideRight':
        return [
          { transform: 'translateX(-20px)', opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ];
      case 'scaleIn':
        return [
          { transform: 'scale(0.8)', opacity: 0 },
          { transform: 'scale(1)', opacity: 1 }
        ];
      case 'scaleOut':
        return [
          { transform: 'scale(1)', opacity: 1 },
          { transform: 'scale(0.8)', opacity: 0 }
        ];
      default:
        return [];
    }
  };

  const getEasingFunction = (easing: EasingType): string => {
    switch (easing) {
      case 'linear': return 'linear';
      case 'ease': return 'ease';
      case 'easeIn': return 'ease-in';
      case 'easeOut': return 'ease-out';
      case 'easeInOut': return 'ease-in-out';
      case 'bounce': return 'cubic-bezier(0.68, -0.55, 0.265, 1.55)';
      case 'elastic': return 'cubic-bezier(0.68, -0.6, 0.32, 1.6)';
      case 'back': return 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      default: return 'ease-out';
    }
  };

  if (!isMounted && unmountOnExit) {
    return null;
  }

  return (
    <div ref={elementRef as any} className={cn('inline-block', className)}>
      {children}
    </div>
  );
};

// Modern hover effect component
interface HoverEffectProps {
  children: React.ReactNode;
  className?: string;
  effect?: 'scale' | 'lift' | 'glow' | 'rotate' | 'underline' | 'background' | 'border';
  scale?: number;
  lift?: number;
  glowColor?: string;
  rotate?: number;
  underlineColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  duration?: number;
  easing?: EasingType;
}

export const HoverEffect: React.FC<HoverEffectProps> = ({
  children,
  className,
  effect = 'lift',
  scale = 1.05,
  lift = 4,
  glowColor = 'rgba(59, 130, 246, 0.5)',
  rotate = 5,
  underlineColor = 'currentColor',
  backgroundColor = 'rgba(59, 130, 246, 0.1)',
  borderColor = 'rgba(59, 130, 246, 0.5)',
  duration = 200,
  easing = 'easeOut',
}) => {
  const getHoverStyles = (): React.CSSProperties => {
    switch (effect) {
      case 'scale':
        return { transform: `scale(${scale})` };
      case 'lift':
        return { transform: `translateY(-${lift}px)` };
      case 'glow':
        return { boxShadow: `0 0 20px ${glowColor}` };
      case 'rotate':
        return { transform: `rotate(${rotate}deg)` };
      case 'underline':
        return { textDecoration: `underline ${underlineColor}` };
      case 'background':
        return { backgroundColor };
      case 'border':
        return { borderColor };
      default:
        return {};
    }
  };

  return (
    <div
      className={cn(
        'transition-all duration-200 ease-out cursor-pointer',
        className
      )}
      style={{
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: getEasingFunction(easing),
      }}
    >
      <div
        className="hover:effect-target"
        style={{
          transition: 'all 0.2s ease-out',
        }}
      >
        {children}
      </div>
      <style jsx>{`
        .hover:effect-target:hover {
          ${Object.entries(getHoverStyles())
            .map(([key, value]) => `${key}: ${value} !important`)
            .join('; ')}
        }
      `}</style>
    </div>
  );
};

// Modern loading skeleton component
interface SkeletonProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  variant?: 'rectangular' | 'circular' | 'text' | 'avatar';
  animation?: 'pulse' | 'wave' | 'none';
  lines?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  width = '100%',
  height = '1rem',
  variant = 'rectangular',
  animation = 'pulse',
  lines = 1,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'text':
        return 'rounded';
      case 'avatar':
        return 'rounded-full';
      default:
        return 'rounded-md';
    }
  };

  const getAnimationClasses = () => {
    switch (animation) {
      case 'pulse':
        return 'animate-pulse';
      case 'wave':
        return 'animate-wave';
      case 'none':
        return '';
      default:
        return 'animate-pulse';
    }
  };

  const baseClasses = cn(
    'bg-gray-200',
    getVariantClasses(),
    getAnimationClasses(),
    className
  );

  if (lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={baseClasses}
            style={{
              width: index === lines - 1 ? '80%' : width,
              height,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={baseClasses}
      style={{
        width,
        height,
      }}
    />
  );
};

// Modern progress indicator component
interface ProgressProps {
  value: number;
  max?: number;
  className?: string;
  variant?: 'linear' | 'circular' | 'determinate' | 'indeterminate';
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  backgroundColor?: string;
  showValue?: boolean;
  label?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  className,
  variant = 'linear',
  size = 'md',
  color = 'bg-blue-600',
  backgroundColor = 'bg-gray-200',
  showValue = false,
  label,
}) => {
  const percentage = Math.min((value / max) * 100, 100);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return variant === 'circular' ? 'w-8 h-8' : 'h-1';
      case 'lg':
        return variant === 'circular' ? 'w-16 h-16' : 'h-4';
      default:
        return variant === 'circular' ? 'w-12 h-12' : 'h-2';
    }
  };

  if (variant === 'circular') {
    const circumference = 2 * Math.PI * 20;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className={cn('relative inline-flex items-center justify-center', getSizeClasses(), className)}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className={backgroundColor.replace('bg-', 'text-')}
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
            className={color.replace('bg-', 'text-')}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        {showValue && (
          <span className="absolute text-xs font-medium text-gray-700">
            {Math.round(percentage)}%
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700">{label}</span>
          {showValue && (
            <span className="text-sm font-medium text-gray-700">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div className={cn('w-full', backgroundColor, 'rounded-full overflow-hidden', getSizeClasses())}>
        <div
          className={cn('h-full transition-all duration-300 ease-out', color, 'rounded-full')}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

// Hook for intersection observer (for scroll animations)
export const useIntersectionObserver = (
  options: IntersectionObserverInit = {}
) => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [options]);

  return { ref, isIntersecting };
};

// Modern scroll animation component
interface ScrollAnimationProps {
  children: React.ReactNode;
  className?: string;
  animation: AnimationType;
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
  duration?: number;
  delay?: number;
  easing?: EasingType;
}

export const ScrollAnimation: React.FC<ScrollAnimationProps> = ({
  children,
  className,
  animation,
  threshold = 0.1,
  rootMargin = '0px',
  triggerOnce = true,
  duration = 600,
  delay = 0,
  easing = 'easeOut',
}) => {
  const { ref, isIntersecting } = useIntersectionObserver({
    threshold,
    rootMargin,
  });

  return (
    <div ref={ref as any} className={cn('opacity-0', className)}>
      <Animation
        type={animation}
        duration={duration}
        delay={delay}
        easing={easing}
        trigger="onMount"
      >
        {children}
      </Animation>
    </div>
  );
};

// Helper function for easing
const getEasingFunction = (easing: EasingType): string => {
  switch (easing) {
    case 'linear': return 'linear';
    case 'ease': return 'ease';
    case 'easeIn': return 'ease-in';
    case 'easeOut': return 'ease-out';
    case 'easeInOut': return 'ease-in-out';
    case 'bounce': return 'cubic-bezier(0.68, -0.55, 0.265, 1.55)';
    case 'elastic': return 'cubic-bezier(0.68, -0.6, 0.32, 1.6)';
    case 'back': return 'cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    default: return 'ease-out';
  }
};

export const ModernAnimations = {
  Animation,
  Transition,
  HoverEffect,
  Skeleton,
  Progress,
  ScrollAnimation,
  useIntersectionObserver,
};

export default ModernAnimations;