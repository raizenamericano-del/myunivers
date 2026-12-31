'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SettingsProvider } from '@/lib/settings';
import { PinGate } from './PinGate';
import { Experience } from './Experience';
import { SealGate } from './ui/SealGate';

export function RootShell({ initialAuthed }: { initialAuthed: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [sealed, setSealed] = useState(true);
  const router = useRouter();

  // segel cuma sekali per sesi browser — tidak ada kunci jam
  useEffect(() => {
    try {
      if (sessionStorage.getItem('sinta-seal') === 'open') setSealed(false);
    } catch {
      /* ignore */
    }
  }, []);

  const openSeal = () => {
    try {
      sessionStorage.setItem('sinta-seal', 'open');
    } catch {
      /* ignore */
    }
    setSealed(false);
  };

  return (
    <SettingsProvider>
      {authed ? (
        sealed ? <SealGate onOpen={openSeal} /> : <Experience />
      ) : (
        <PinGate
          onUnlocked={() => {
            setAuthed(true);
            router.refresh();
          }}
        />
      )}
    </SettingsProvider>
  );
}
