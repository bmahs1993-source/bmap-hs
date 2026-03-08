
/**
 * Global Sound Effects Utility
 */
const SOUNDS = {
  login: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  logout: 'https://assets.mixkit.co/active_storage/sfx/2567/2567-preview.mp3',
  save: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  upload: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3',
};

export const playSound = (type: keyof typeof SOUNDS) => {
  try {
    const audio = new Audio(SOUNDS[type]);
    audio.volume = 0.5;
    audio.play().catch(e => console.warn('Sound play failed:', e));
  } catch (e) {
    console.warn('Audio initialization failed:', e);
  }
};
