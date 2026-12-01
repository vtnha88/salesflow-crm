# Motion Animations

This project uses **Framer Motion** to provide smooth fade-in animations for page elements. Here are the available components and hooks:

## Components

### 1. FadeIn
A simple component that wraps elements with a fade-in animation.

```tsx
import { FadeIn } from '@/components/motion';

export default function MyPage() {
  return (
    <FadeIn delay={0.1} duration={0.6}>
      <div>Content that fades in</div>
    </FadeIn>
  );
}
```

**Props:**
- `delay` - Animation delay in seconds (default: 0)
- `duration` - Animation duration in seconds (default: 0.6)
- `className` - CSS classes to apply
- All standard motion div props

### 2. StaggerContainer + StaggerItem
For animating multiple elements with staggered timing.

```tsx
import { StaggerContainer, StaggerItem } from '@/components/motion';

export default function MyPage() {
  return (
    <StaggerContainer staggerDelay={0.1} delayChildren={0}>
      <StaggerItem>
        <Card>Item 1</Card>
      </StaggerItem>
      <StaggerItem>
        <Card>Item 2</Card>
      </StaggerItem>
      <StaggerItem>
        <Card>Item 3</Card>
      </StaggerItem>
    </StaggerContainer>
  );
}
```

**StaggerContainer Props:**
- `staggerDelay` - Delay between each child animation (default: 0.1s)
- `delayChildren` - Initial delay before animations start (default: 0)
- `className` - CSS classes to apply

### 3. MotionProvider
Wraps your page content for consistent animation setup.

```tsx
import { MotionProvider } from '@/components/motion';

export default function MyPage() {
  return (
    <MotionProvider>
      <div>Page content</div>
    </MotionProvider>
  );
}
```

## Hook

### useFadeIn
For more control over animations using refs and Intersection Observer.

```tsx
import { useFadeIn } from '@/hooks/use-fade-in';
import { useRef } from 'react';
import { motion } from 'framer-motion';

export default function MyComponent() {
  const ref = useRef(null);
  const { initial, animate } = useFadeIn(ref, { delay: 0.2, duration: 0.6 });

  return (
    <motion.div ref={ref} initial={initial} animate={animate}>
      Content fades in when visible
    </motion.div>
  );
}
```

## Usage Examples

### Basic Page Fade-In
```tsx
<FadeIn>
  <PageHeader title="Dashboard" />
</FadeIn>
```

### Cards with Stagger
```tsx
<StaggerContainer staggerDelay={0.1}>
  {items.map((item) => (
    <StaggerItem key={item.id}>
      <Card {...item} />
    </StaggerItem>
  ))}
</StaggerContainer>
```

### Complex Layout
```tsx
<MotionProvider>
  <FadeIn delay={0.1}>
    <PageHeader />
  </FadeIn>
  
  <StaggerContainer delayChildren={0.3} staggerDelay={0.1}>
    <StaggerItem>
      <LeftPanel />
    </StaggerItem>
    <StaggerItem>
      <MainContent />
    </StaggerItem>
    <StaggerItem>
      <RightPanel />
    </StaggerItem>
  </StaggerContainer>
</MotionProvider>
```

## Animation Defaults

All animations use the following defaults:
- **Initial State**: `opacity: 0, y: 20px` (subtle up movement)
- **Final State**: `opacity: 1, y: 0`
- **Duration**: 0.6s (adjustable per component)
- **Easing**: `easeOut` (smooth deceleration)

## Customization

You can customize animations by:
1. Adjusting `duration` and `delay` props
2. Creating your own motion components
3. Using `motion` primitives directly from Framer Motion

Example custom component:
```tsx
import { motion } from 'framer-motion';

export const SlideIn = ({ children, ...props }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.5 }}
    {...props}
  >
    {children}
  </motion.div>
);
```
