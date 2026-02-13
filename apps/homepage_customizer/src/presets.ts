export interface ProfileTheme {
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  backgroundGradient?: string;
  fontFamily: string;
  fontSize: number;
  borderStyle: string;
  padding: number;
  borderRadius: number;
  animation: string;
}

export const presetThemes: { name: string; theme: ProfileTheme }[] = [
  {
    name: 'Galaxy',
    theme: {
      backgroundColor: '#1a0533',
      textColor: '#ffffff',
      borderColor: '#6b21a8',
      backgroundGradient: 'linear-gradient(135deg, #1a0533 0%, #2d1b69 50%, #1a0533 100%)',
      fontFamily: 'Courier New',
      fontSize: 16,
      borderStyle: 'solid',
      padding: 24,
      borderRadius: 12,
      animation: 'sparkle',
    },
  },
  {
    name: 'Emo',
    theme: {
      backgroundColor: '#0a0a0a',
      textColor: '#ff1493',
      borderColor: '#ff1493',
      fontFamily: 'Impact',
      fontSize: 16,
      borderStyle: 'dashed',
      padding: 20,
      borderRadius: 0,
      animation: 'pulse',
    },
  },
  {
    name: 'Scene',
    theme: {
      backgroundColor: '#00ff00',
      textColor: '#000000',
      borderColor: '#ff00ff',
      backgroundGradient: 'linear-gradient(45deg, #00ff00, #00ccff, #ff00ff)',
      fontFamily: 'Comic Sans MS',
      fontSize: 18,
      borderStyle: 'dotted',
      padding: 16,
      borderRadius: 16,
      animation: 'rainbow',
    },
  },
  {
    name: 'Retro',
    theme: {
      backgroundColor: '#d2b48c',
      textColor: '#4a2c0a',
      borderColor: '#8b4513',
      fontFamily: 'Georgia',
      fontSize: 16,
      borderStyle: 'double',
      padding: 24,
      borderRadius: 4,
      animation: 'none',
    },
  },
  {
    name: 'Neon',
    theme: {
      backgroundColor: '#0a0a0a',
      textColor: '#00ffff',
      borderColor: '#00ffff',
      backgroundGradient: 'linear-gradient(180deg, #0a0a0a 0%, #0d0d2b 100%)',
      fontFamily: 'Courier New',
      fontSize: 16,
      borderStyle: 'solid',
      padding: 20,
      borderRadius: 8,
      animation: 'pulse',
    },
  },
  {
    name: 'Grunge',
    theme: {
      backgroundColor: '#2a2a2a',
      textColor: '#d4a017',
      borderColor: '#555555',
      fontFamily: 'Times New Roman',
      fontSize: 16,
      borderStyle: 'ridge',
      padding: 20,
      borderRadius: 2,
      animation: 'none',
    },
  },
  {
    name: 'Y2K',
    theme: {
      backgroundColor: '#c0c0c0',
      textColor: '#6a0dad',
      borderColor: '#9370db',
      backgroundGradient: 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 50%, #c0c0c0 100%)',
      fontFamily: 'Impact',
      fontSize: 18,
      borderStyle: 'groove',
      padding: 24,
      borderRadius: 16,
      animation: 'sparkle',
    },
  },
  {
    name: 'Pastel',
    theme: {
      backgroundColor: '#ffc0cb',
      textColor: '#4b0082',
      borderColor: '#dda0dd',
      backgroundGradient: 'linear-gradient(135deg, #ffc0cb 0%, #e6e6fa 100%)',
      fontFamily: 'Georgia',
      fontSize: 16,
      borderStyle: 'solid',
      padding: 24,
      borderRadius: 20,
      animation: 'none',
    },
  },
  {
    name: 'Mustard',
    theme: {
      backgroundColor: '#ffdb58',
      textColor: '#5c4033',
      borderColor: '#cc9900',
      backgroundGradient: 'linear-gradient(135deg, #ffdb58 0%, #ffd700 50%, #daa520 100%)',
      fontFamily: 'Impact',
      fontSize: 18,
      borderStyle: 'ridge',
      padding: 20,
      borderRadius: 8,
      animation: 'pulse',
    },
  },
];
