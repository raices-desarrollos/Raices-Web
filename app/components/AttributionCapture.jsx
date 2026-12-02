'use client';

import { useEffect } from 'react';
import { captureAttribution } from '../lib/attribution';

/** Registra los UTM y el origen de la visita (ver lib/attribution.js). No renderiza nada. */
export default function AttributionCapture() {
  useEffect(() => {
    captureAttribution();
  }, []);
  return null;
}
