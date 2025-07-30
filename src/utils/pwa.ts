// PWA utility functions

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Check if the app is running as a PWA
export const isPWA = (): boolean => {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true ||
         document.referrer.includes('android-app://');
};

// Check if the app can be installed
export const canInstallPWA = (): boolean => {
  return 'serviceWorker' in navigator && 'BeforeInstallPromptEvent' in window;
};

// Get PWA install prompt
let deferredPrompt: BeforeInstallPromptEvent | null = null;

export const setInstallPrompt = (event: BeforeInstallPromptEvent): void => {
  deferredPrompt = event;
};

export const getInstallPrompt = (): BeforeInstallPromptEvent | null => {
  return deferredPrompt;
};

export const clearInstallPrompt = (): void => {
  deferredPrompt = null;
};

// Show PWA install prompt
export const showInstallPrompt = async (): Promise<boolean> => {
  if (!deferredPrompt) {
    return false;
  }

  try {
    await deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    
    if (choiceResult.outcome === 'accepted') {
      console.log('User accepted the install prompt');
      clearInstallPrompt();
      return true;
    } else {
      console.log('User dismissed the install prompt');
      return false;
    }
  } catch (error) {
    console.error('Error showing install prompt:', error);
    return false;
  }
};

// Check if service worker is supported and active
export const isServiceWorkerActive = (): boolean => {
  return 'serviceWorker' in navigator && navigator.serviceWorker.controller !== null;
};

// Update service worker
export const updateServiceWorker = async (): Promise<boolean> => {
  if (!('serviceWorker' in navigator)) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.update();
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error updating service worker:', error);
    return false;
  }
};

// Listen for PWA install events
export const setupPWAListeners = (): void => {
  // Listen for beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    setInstallPrompt(event as BeforeInstallPromptEvent);
    
    // Dispatch custom event for components to listen to
    window.dispatchEvent(new CustomEvent('pwa-install-available'));
  });

  // Listen for app installed event
  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    clearInstallPrompt();
    
    // Dispatch custom event for components to listen to
    window.dispatchEvent(new CustomEvent('pwa-installed'));
  });

  // Listen for service worker updates
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('Service worker updated');
      
      // Dispatch custom event for components to listen to
      window.dispatchEvent(new CustomEvent('pwa-updated'));
    });
  }
};

// Get device info for PWA optimization
export const getDeviceInfo = () => {
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);
  const isMobile = isIOS || isAndroid || /Mobi|Mobile/.test(userAgent);
  
  return {
    isIOS,
    isAndroid,
    isMobile,
    isPWA: isPWA(),
    canInstall: canInstallPWA(),
    isServiceWorkerActive: isServiceWorkerActive()
  };
};