import type { Plugin } from 'vite';

/**
 * Adds modulepreload links for dynamically imported chunks.
 * This improves loading performance by preloading chunks that will be needed.
 */
export function preloadDynamicChunks(): Plugin {
  let base = '/';

  return {
    name: 'preload-dynamic-chunks',

    configResolved(config) {
      base = config.base;
    },

    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) return html;

      const files = new Set<string>();

      for (const [fileName, chunk] of Object.entries(ctx.bundle)) {
        if (fileName.startsWith('assets/setup-') && fileName.endsWith('.js')) {
          files.add(fileName);

          if (chunk.type === 'chunk') {
            for (const imported of chunk.imports) {
              const dep = ctx.bundle[imported];
              if (dep?.type === 'chunk' && !dep.isEntry) {
                files.add(imported);
              }
            }
          }
        }
      }

      const preloads = [...files].map(
        (fileName) =>
          `<link rel="modulepreload" crossorigin href="${base}${fileName}">`
      );

      if (preloads.length === 0) return html;

      return html.replace('</head>', `${preloads.join('\n')}\n</head>`);
    },
  };
}