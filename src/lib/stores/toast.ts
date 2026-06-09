import { writable } from 'svelte/store';

export type ToastMessage = {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
};

const { subscribe, update } = writable<ToastMessage[]>([]);

let idCounter = 0;

export const toast = {
  subscribe,
  show: (message: string, type: 'success' | 'error' | 'info' = 'success', duration = 3000) => {
    const id = ++idCounter;
    update(messages => [...messages, { id, message, type }]);
    setTimeout(() => {
      update(messages => messages.filter(m => m.id !== id));
    }, duration);
  },
  remove: (id: number) => {
    update(messages => messages.filter(m => m.id !== id));
  }
};
