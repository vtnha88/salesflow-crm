/**
 * Common animation wrapper patterns for reusable page layouts
 */
import { ReactNode } from 'react';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/motion';

/**
 * List page layout with header and staggered table rows
 */
interface ListPageLayoutProps {
  children: ReactNode;
}

export const AnimatedListPageLayout = ({ children }: ListPageLayoutProps) => {
  return <>{children}</>;
};

/**
 * Grid page layout with header and staggered cards
 */
interface GridPageLayoutProps {
  children: ReactNode;
}

export const AnimatedGridPageLayout = ({ children }: GridPageLayoutProps) => {
  return <>{children}</>;
};

/**
 * Detail page layout with header and staggered sections
 */
interface DetailPageLayoutProps {
  children: ReactNode;
}

export const AnimatedDetailPageLayout = ({ children }: DetailPageLayoutProps) => {
  return <>{children}</>;
};

/**
 * Quick wrapper for page header with fade-in
 */
interface PageHeaderWrapperProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
}

export const PageHeaderWrapper = ({
  children,
  delay = 0.1,
  duration = 0.5,
}: PageHeaderWrapperProps) => {
  return (
    <FadeIn delay={delay} duration={duration}>
      {children}
    </FadeIn>
  );
};

/**
 * Quick wrapper for content grid with stagger
 */
interface ContentGridWrapperProps {
  children: ReactNode;
  delay?: number;
  stagger?: number;
}

export const ContentGridWrapper = ({
  children,
  delay = 0.3,
  stagger = 0.08,
}: ContentGridWrapperProps) => {
  return (
    <StaggerContainer delayChildren={delay} staggerDelay={stagger}>
      {children}
    </StaggerContainer>
  );
};

/**
 * Quick wrapper for a single stagger item
 */
interface StaggerItemWrapperProps {
  children: ReactNode;
  className?: string;
}

export const AnimatedItem = ({
  children,
  className = '',
}: StaggerItemWrapperProps) => {
  return (
    <StaggerItem className={className}>
      {children}
    </StaggerItem>
  );
};
