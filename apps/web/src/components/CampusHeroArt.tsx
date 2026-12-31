'use client';

import { Box } from '@mui/material';

export function CampusHeroArt() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        minHeight: { xs: 250, sm: 280 },
        borderRadius: '4px',
        overflow: 'hidden',
        background: 'linear-gradient(180deg,#dcecff 0%,#f7fbff 55%,#e7f6ea 100%)',
        border: '1px solid #d7e2f0',
        boxShadow: '0 10px 28px rgba(10,46,92,.10)',
        px: { xs: 1.5, sm: 2 },
        pt: 2,
        pb: 1.5,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1.5 }}>
        <Box sx={{ bgcolor: '#fff', px: 1.2, py: 0.4, borderRadius: '4px', fontWeight: 800, color: '#0a2e5c', fontSize: 12, flex: 'none' }}>
          PDF Wallah Campus
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 0.6, maxWidth: { xs: 148, sm: 180 } }}>
          {['TG', 'YT', 'IG', 'FB', 'WA', 'PDF', 'TS', 'BOOK'].map((label, i) => (
            <Box
              key={label}
              className="floaty"
              sx={{
                width: { xs: 28, sm: 32 },
                height: { xs: 28, sm: 32 },
                borderRadius: '50%',
                bgcolor: i % 2 ? '#f47b20' : '#0a2e5c',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontSize: 9,
                fontWeight: 800,
                animation: `floaty ${3 + i * 0.2}s ease-in-out infinite`,
              }}
            >
              {label}
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ position: 'relative', flex: 1, minHeight: { xs: 132, sm: 148 }, mt: 'auto' }}>
        <Box sx={{ position: 'absolute', left: '6%', right: '6%', bottom: 0, height: { xs: 108, sm: 120 }, bgcolor: '#0a2e5c', borderRadius: '4px 4px 0 0' }} />
        <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: 0, width: { xs: 58, sm: 70 }, height: { xs: 68, sm: 78 }, bgcolor: '#f47b20', borderRadius: '4px 4px 0 0' }} />
        <Box sx={{ position: 'absolute', left: '16%', bottom: { xs: 52, sm: 58 }, width: { xs: 36, sm: 46 }, height: { xs: 36, sm: 46 }, bgcolor: '#fff', border: '3px solid #0a2e5c', borderRadius: '4px' }} />
        <Box sx={{ position: 'absolute', right: '16%', bottom: { xs: 52, sm: 58 }, width: { xs: 36, sm: 46 }, height: { xs: 36, sm: 46 }, bgcolor: '#fff', border: '3px solid #0a2e5c', borderRadius: '4px' }} />
        {[0, 1, 2, 3].map((i) => (
          <Box
            key={i}
            className="campus-page"
            sx={{
              position: 'absolute',
              left: `${22 + i * 16}%`,
              bottom: 54,
              width: 16,
              height: 22,
              bgcolor: '#fff',
              border: '1px solid #0a2e5c',
              animation: `fly ${4 + i}s linear infinite`,
              animationDelay: `${i * 0.6}s`,
            }}
          />
        ))}
      </Box>

      <Box sx={{ mt: 1.2, color: '#0a2e5c', fontWeight: 800, fontSize: { xs: 12, sm: 13 }, lineHeight: 1.35 }}>
        Students padh rahe hain • Notes • Test Series • Physical Book
      </Box>
    </Box>
  );
}
