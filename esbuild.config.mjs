module.exports = {
  entry: './src/main.ts',
  outfile: './main.js',
  minify: false, // Set to true for production builds
  bundle: true,
  sourcemap: true,
  format: 'cjs', // CommonJS format for Node.js/Obsidian
  external: ['obsidian'], // Mark 'obsidian' as external
  platform: 'node',
  target: 'node16', // Target Node.js 16+
  define: {
    'process.env.NODE_ENV': JSON.stringify('development') // Or 'production'
  },
  plugins: []
};