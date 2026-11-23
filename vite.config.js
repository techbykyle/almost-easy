import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
    publicDir: false,
    build: {
        lib: {
            entry: {
                index: resolve(import.meta.dirname, 'src/index.js'),
                'icons/index': resolve(import.meta.dirname, 'src/icons/index.js')
            },
            formats: ['es']
        },
        rolldownOptions: {
            external: (id) => id === 'react' || id.startsWith('react/')
        }
    }
})
