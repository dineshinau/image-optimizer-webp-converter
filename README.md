# Image Optimizer and WebP Converter

A local, Gulp-based tool for preparing images for websites and blogs. It compresses supported images in their original format and creates WebP versions of PNG and JPEG images. Place your images in `src/`, run the tool, and collect the results from `dist/`. Source files are left unchanged.

## Requirements

- Node.js 18 or newer, as required by the installed dependencies.
- npm, included with Node.js.
- Git, if you want to clone the repository.

Check that Node.js and npm are available:

```sh
node --version
npm --version
```

## Installation

Clone the repository and install its dependencies:

```sh
git clone https://github.com/dineshinau/image-optimizer-webp-converter.git
cd image-optimizer-webp-converter
npm ci
```

Run all commands below from this project directory. Gulp is installed locally with the dependencies; a global Gulp installation is not needed. Include development dependencies when installing, since they contain the image-processing tools.

## Optimize and convert images

1. Place your images directly inside `src/`. The repository includes sample images; move those out of `src/` if you only want to process your own files. Files in nested folders are not processed by the current configuration.
2. Start the tool:

   ```sh
   npm start
   ```

3. Open `dist/` to find the optimized originals and WebP versions. Wait for image processing to finish before using the output.
4. Keep the command running while you work. It watches `src/` from startup and processes supported images as you add, edit, or rename them. Press **Ctrl+C** to stop it.

For example, adding `product.jpg` and `banner.png` produces:

```text
src/
  product.jpg
  banner.png
dist/
  product.jpg      # Optimized JPEG
  product.webp    # WebP version
  banner.png      # Optimized PNG
  banner.webp     # WebP version
```

Both tasks read the source images independently: WebP files are generated from `src/`, rather than from the compressed copies in `dist/`. Compression results depend on the source image; compare file sizes and visual quality before publishing.

### Run once without watching

Optimize images in their original formats:

```sh
npx gulp optimize
```

Create WebP versions only:

```sh
npx gulp optimize:webp
```

Run both tasks once:

```sh
npx gulp optimize optimize:webp
```

To watch for future changes without an initial processing run, use `npx gulp watch`.

## Supported formats

| Source format | Optimize original format | Create WebP |
| --- | --- | --- |
| PNG (`.png`, `.PNG`) | Yes | Yes |
| JPEG (`.jpg`, `.JPG`, `.jpeg`, `.JPEG`) | Yes | Yes |
| GIF (`.gif`, `.GIF`) | Yes | No |
| SVG (`.svg`, `.SVG`) | Yes | No |
| AVIF, JFIF, TIFF, existing WebP, and other extensions | No | No |

The current file patterns only match the lowercase and uppercase extensions listed above. AVIF files are not processed, even though an AVIF sample is included in the repository. GIF files match the WebP task's input pattern, but the WebP plugin does not convert them.

## Adjust image quality

Edit the encoder for the output format you want to change. Lowering `quality` usually produces a smaller file at the cost of some detail. Raising `optimizationLevel` spends more time looking for a smaller file while preserving the pixels supplied to that encoder. Both settings preserve image dimensions.

### Original-format files

The encoder settings are together in the [optimize task](./gulpfile.js#L28).

| Format and encoder | Current setting | How to tune it |
| --- | --- | --- |
| GIF · `gifsicle` | `optimizationLevel: 1` | Use `1` for the fastest build, `2` for a middle ground, or `3` for the strongest compression effort. |
| JPEG · `mozjpeg` | `quality: 75` | On a scale of `0–100`, try `65` for a smaller photo or `85` to retain more detail. |
| PNG · `pngquant` | `quality: [0.55, 0.6]` | The first value is the minimum acceptable quality and the second is the target. Both range from `0` to `1`. Try `[0.4, 0.5]` for smaller files or `[0.8, 0.95]` to preserve smoother gradients. |
| PNG · `optipng` | `optimizationLevel: 5` | This lossless pass runs after `pngquant`. Levels range from `0` to `7`. Try `2` for faster builds or `7` for maximum effort. The extra size savings can be small. |

**For lossless PNGs**, remove the `pngquant(...),` line and keep `optipng(...),`. This preserves exact pixel colors in screenshots, logos, and diagrams.

The GIF option `interlaced: true` and the JPEG option `progressive: true` let an image appear in stages as it loads. You can leave both enabled when tuning compression.

### WebP files

WebP has its own `webp({ quality: 75 })` setting in the [WebP task](./gulpfile.js#L49). Try `65` for smaller WebP files or `85` for higher visual quality. This task reads directly from `src/`, so changing JPEG or PNG quality affects only the original-format outputs.

After saving `gulpfile.js`, run `npx gulp optimize` for original-format files or `npx gulp optimize:webp` for WebP files. If watch mode is running, press **Ctrl+C** and restart `npm start` to apply the new settings.

## Output and troubleshooting

- **No output for an image:** check its extension against the table above and make sure it is directly inside `src/`.
- **The command keeps running:** `npm start` includes watch mode. Use the one-time commands above when you want it to exit after processing.
- **Files overwrite each other:** output uses the source filename. For example, `photo.jpg` and `photo.png` both produce `photo.webp`. Give input images distinct base names to avoid collisions.
- **Old files remain in `dist/`:** the tool does not clean the output folder or remove outputs when a source is deleted. Remove unwanted output files manually before preparing a fresh batch.
- **Installation or image-binary errors:** the dependencies install native image tools. Check the npm error output for download failures or missing build tools. Install dependencies with lifecycle scripts enabled and avoid `--omit=dev` or `--omit=optional`, which can leave required tools unavailable.

## License

See [LICENSE](LICENSE) for the GNU General Public License v3 text.
