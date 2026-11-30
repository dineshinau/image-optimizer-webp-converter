import gulp from "gulp"
import imagemin, { gifsicle, mozjpeg, optipng, svgo } from "gulp-imagemin"
import webp from "gulp-webp"
import pngquant from "imagemin-pngquant"

gulp.task("optimize", () => {
  return gulp
    .src("src/*.{png,PNG,jpg,JPG,jpeg,JPEG,gif,GIF,svg,SVG}", { encoding: false })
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
})

gulp.task("optimize:webp", () => {
  return gulp
    .src("src/*.{png,PNG,jpg,JPG,jpeg,JPEG,gif,GIF}", { encoding: false })
    .pipe(webp({ quality: 75 }))
    // gulp-webp can pass through the original JPEG when conversion is unsupported.
    .filter(file => file.extname === ".webp")
    .pipe(gulp.dest("dist"))
})

gulp.task("watch", () => {
  gulp.watch("src/*.{png,PNG,jpg,JPG,jpeg,JPEG,gif,GIF,svg,SVG}", gulp.parallel("optimize", "optimize:webp"))
})

gulp.task("default", gulp.series(gulp.parallel("optimize", "optimize:webp"), "watch"))
