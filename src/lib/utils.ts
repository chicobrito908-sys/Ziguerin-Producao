import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getScaleLabel(scale: string | undefined | null) {
  if (!scale || scale === 'none' || scale === '') return 'Sem Escala';
  return scale;
}
