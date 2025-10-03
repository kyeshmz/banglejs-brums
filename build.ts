import * as esbuild from 'esbuild';
import { es5Plugin } from 'esbuild-plugin-es5';

async function build() {
  try {
    // Build the main bundle
    const result = await esbuild.build({
      entryPoints: ['src/main.ts'],
      bundle: true,
      
      // minify: true,
      platform: 'neutral',
      format: 'cjs',
      outfile: 'dist/bundle.js',
      external: ['Font8x16', 'Storage', 'Font6x12', 'FontDylex7x13', 'crypto'],
      define: {
        'DEBUG': 'false',
      },
      // drop: ['console'], // This removes all console.* calls
      plugins: [es5Plugin()],
      metafile: true,
      banner: {
        js: 'var module = typeof module !== "undefined" ? module : {exports: {}};'
      }
    });

    console.log('Build completed successfully!');
    
    if (result.metafile) {
      const outputFile = Object.keys(result.metafile.outputs)[0];
      const size = result.metafile.outputs[outputFile].bytes / 1024;
      console.log(`JS size: ${size.toFixed(2)} KB`);
    }
  } catch (error) {
    console.error('Build failed:', error);
  }
}

build(); 