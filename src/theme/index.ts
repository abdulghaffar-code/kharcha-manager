// ============================================
// Kharcha Manager - Theme Configuration
// Premium soft color palette for Light & Dark modes
// Light theme is default — clean, elegant, warm
// ============================================

export const LightTheme = {
  mode: 'light' as const,
  colors: {
    // Backgrounds — warm off-white
    background: '#F5F3F0',
    surface: '#FFFFFF',
    surfaceElevated: '#FAFAF8',
    card: '#FFFFFF',
    
    // Text — warm charcoal tones
    text: '#1C1917',
    textSecondary: '#78716C',
    textTertiary: '#A8A29E',
    textInverse: '#FFFFFF',
    
    // Primary — rich premium golden
    primary: '#D97706',
    primaryLight: '#FEF3C7',
    primaryDark: '#B45309',
    
    // Accent — soft rose/pink
    accent: '#E5599A',
    accentLight: '#FDF0F6',
    
    // Success / Error / Warning — muted tones
    success: '#2D9D6F',
    successLight: '#E8F8F0',
    error: '#D64545',
    errorLight: '#FDF0F0',
    warning: '#D4880F',
    warningLight: '#FDF6E8',
    
    // Borders & Dividers — warm grays
    border: '#E7E5E4',
    borderLight: '#F5F3F0',
    divider: '#F0EEEB',
    
    // Gradients — soft premium golden
    gradientStart: '#F59E0B',
    gradientMiddle: '#D97706',
    gradientEnd: '#FBBF24',
    
    headerGradientStart: '#F59E0B',
    headerGradientEnd: '#D97706',
    
    // Shadows — warm & subtle
    shadow: 'rgba(28, 25, 23, 0.05)',
    shadowMedium: 'rgba(28, 25, 23, 0.08)',
    
    // Tab bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#E7E5E4',
    tabActive: '#D97706',
    tabInactive: '#A8A29E',
    
    // Input
    inputBg: '#F5F3F0',
    inputBorder: '#E7E5E4',
    inputFocusBorder: '#D97706',
    
    // Overlay
    overlay: 'rgba(28, 25, 23, 0.35)',
    
    // Status bar
    statusBarStyle: 'light' as const,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 9999,
  },
  typography: {
    h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
    h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
    h3: { fontSize: 18, fontWeight: '600' as const, letterSpacing: -0.2 },
    body: { fontSize: 15, fontWeight: '400' as const, letterSpacing: 0 },
    bodyBold: { fontSize: 15, fontWeight: '600' as const, letterSpacing: 0 },
    caption: { fontSize: 13, fontWeight: '400' as const, letterSpacing: 0.1 },
    captionBold: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.1 },
    small: { fontSize: 11, fontWeight: '500' as const, letterSpacing: 0.2 },
    amount: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -1 },
    amountMedium: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.5 },
  },
};

export const DarkTheme = {
  ...LightTheme,
  mode: 'dark' as const,
  colors: {
    // Backgrounds
    background: '#0F1117',
    surface: '#1A1D2B',
    surfaceElevated: '#222538',
    card: '#1A1D2B',
    
    // Text
    text: '#F1F2F6',
    textSecondary: '#9DA3B4',
    textTertiary: '#6B7085',
    textInverse: '#1A1D26',
    
    // Primary
    primary: '#FBBF24',
    primaryLight: '#78350F',
    primaryDark: '#FDE68A',
    
    // Accent
    accent: '#F9A8D4',
    accentLight: '#3D1F33',
    
    // Success / Error / Warning
    success: '#34D399',
    successLight: '#132F24',
    error: '#F87171',
    errorLight: '#3B1F1F',
    warning: '#FBBF24',
    warningLight: '#3B2F0F',
    
    // Borders
    border: '#2D3044',
    borderLight: '#222538',
    divider: '#222538',
    
    // Gradients
    gradientStart: '#D97706',
    gradientMiddle: '#B45309',
    gradientEnd: '#F59E0B',
    
    headerGradientStart: '#D97706',
    headerGradientEnd: '#B45309',
    
    // Shadows
    shadow: 'rgba(0, 0, 0, 0.3)',
    shadowMedium: 'rgba(0, 0, 0, 0.5)',
    
    // Tab bar
    tabBar: '#1A1D2B',
    tabBarBorder: '#2D3044',
    tabActive: '#FBBF24',
    tabInactive: '#6B7085',
    
    // Input
    inputBg: '#222538',
    inputBorder: '#2D3044',
    inputFocusBorder: '#FBBF24',
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.6)',
    
    // Status bar
    statusBarStyle: 'light' as const,
  },
};

export type AppTheme = typeof LightTheme;
export type ThemeColors = typeof LightTheme.colors;
