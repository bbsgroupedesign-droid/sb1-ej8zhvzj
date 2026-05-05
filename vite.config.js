import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
      external: ['@supabase/supabase-js'],
      output: {
        paths: {
          '@supabase/supabase-js': 'https://esm.sh/@supabase/supabase-js@2.105.3',
        },
      },
    },
  },
});
