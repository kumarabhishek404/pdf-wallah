import { createTheme, type PaletteMode } from '@mui/material/styles';

const RADIUS = 14;

export function createAppTheme(mode: PaletteMode) {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode,
      primary: { main: '#0a2e5c', dark: '#06204a', light: '#e8f0fb', contrastText: '#fff' },
      secondary: { main: '#f47b20', dark: '#c95a08', light: '#fff1e5', contrastText: '#fff' },
      success: { main: '#1faa55', dark: '#147a3c' },
      background: {
        default: dark ? '#0a1424' : '#ffffff',
        paper: dark ? '#101f38' : '#ffffff',
      },
      text: {
        primary: dark ? '#eaf1fb' : '#12233d',
        secondary: dark ? '#a9bcd6' : '#4c5f7a',
      },
      divider: dark ? '#263d63' : '#d7e2f0',
    },
    typography: {
      fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',
      h1: { fontWeight: 850, letterSpacing: '-0.3px' },
      h2: { fontWeight: 820 },
      button: { fontWeight: 750, textTransform: 'none' },
    },
    shape: { borderRadius: RADIUS },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { minHeight: 48, borderRadius: RADIUS, whiteSpace: 'normal' },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { borderRadius: 999 },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: RADIUS },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { borderRadius: RADIUS, backgroundImage: 'none' },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 12 },
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: {
            borderRadius: RADIUS,
            '&:first-of-type': { borderRadius: RADIUS },
            '&:last-of-type': { borderRadius: RADIUS },
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { borderRadius: 0 },
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          body: { background: dark ? '#0a1424' : '#ffffff' },
        },
      },
    },
  });
}

export const theme = createAppTheme('light');
