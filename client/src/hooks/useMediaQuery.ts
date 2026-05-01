import { useState, useEffect } from 'react';

type Breakpoint = 'mobile' | 'tablet' | 'desktop';

interface MediaQueryResult {
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    breakpoint: Breakpoint;
}

const BREAKPOINTS = {
    mobile: 768,
    tablet: 1024,
};

export function useMediaQuery(): MediaQueryResult {
    const [result, setResult] = useState<MediaQueryResult>(() => {
        if (typeof window === 'undefined') {
            return { isMobile: false, isTablet: false, isDesktop: true, breakpoint: 'desktop' };
        }
        return getBreakpoint(window.innerWidth);
    });

    useEffect(() => {
        const handleResize = () => {
            setResult(getBreakpoint(window.innerWidth));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return result;
}

function getBreakpoint(width: number): MediaQueryResult {
    if (width < BREAKPOINTS.mobile) {
        return { isMobile: true, isTablet: false, isDesktop: false, breakpoint: 'mobile' };
    }
    if (width < BREAKPOINTS.tablet) {
        return { isMobile: false, isTablet: true, isDesktop: false, breakpoint: 'tablet' };
    }
    return { isMobile: false, isTablet: false, isDesktop: true, breakpoint: 'desktop' };
}

export function useIsMobile(): boolean {
    const { isMobile } = useMediaQuery();
    return isMobile;
}
