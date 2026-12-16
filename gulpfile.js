import { mkdirSync } from "node:fs"
import { resolve } from "node:path"
import { Transform } from "node:stream"
import gulp from "gulp"
import imagemin, { gifsicle, mozjpeg, optipng, svgo } from "gulp-imagemin"
import webp from "gulp-webp"
import pngquant from "imagemin-pngquant"

const imageGlob = "src/*.{png,PNG,jpg,JPG,jpeg,JPEG,gif,GIF,svg,SVG}"
const webpGlob = "src/*.{png,PNG,jpg,JPG,jpeg,JPEG,gif,GIF}"

function readImages(glob, files) {
  if (!files) {
    return gulp.src(glob, { encoding: false })
  }

  return gulp.src(glob, {
    encoding: false,
    read: file => files.has(resolve(file.path))
  }).pipe(new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      callback(null, file.contents === null ? undefined : file)
    }
  }))
}

function optimize(files) {
  return readImages(imageGlob, files)
    .pipe(
      imagemin([
        gifsicle({ interlaced: true, optimizationLevel: 1 }),
        mozjpeg({ quality: 75, progressive: true }),
        pngquant({ quality: [0.55, 0.6] }),
        optipng({ optimizationLevel: 5 }),
        svgo({
          plugins: [
            {
              name: "preset-default",
              params: { overrides: { cleanupIDs: false } }
            }
          ]
        })
      ])
    )
    .pipe(gulp.dest("dist"))
}

function optimizeWebp(files) {
  return readImages(webpGlob, files)
    .pipe(webp({ quality: 75 }))
    // gulp-webp can pass through the original JPEG when conversion is unsupported.
    .filter(file => file.extname === ".webp")
    .pipe(gulp.dest("dist"))
}

function watchImages(ignoreInitial) {
  mkdirSync("src", { recursive: true })

  const pending = new Set()
  const watcher = gulp.watch(imageGlob, {
    ignoreInitial,
    events: ["add", "change"],
    awaitWriteFinish: { stabilityThreshold: 1000 }
  }, function convertImages(done) {
    // Changes arriving during this batch belong to the next one.
    const files = new Set(pending)
    pending.clear()
    gulp.parallel(
      function optimizeChanged() { return optimize(files) },
      function webpChanged() { return optimizeWebp(files) }
    )(done)
  })

  function queueImage(path) {
    pending.add(resolve(path))
  }

  watcher.on("add", queueImage).on("change", queueImage)
}

gulp.task("optimize", () => optimize())
gulp.task("optimize:webp", () => optimizeWebp())
gulp.task("watch", () => watchImages(true))
gulp.task("default", () => watchImages(false))
