---
title: Images as arrays
summary: Treat pictures as arrays of pixels - shapes and channels, cropping, flipping, rotating, brightness and contrast, greyscale conversion, masks and simple filters.
chapter: Applied NumPy
minutes: 11
quiz:
  - q: "What shape does a 480 x 640 colour image usually have?"
    kind: single
    options: ["(640, 480)", "(480, 640, 3)", "(3, 480)"]
    correct: [1]
    explain: "(height, width, channels): rows first, then columns, then red, green and blue."
  - q: "Why must you be careful when brightening a uint8 image by adding 50?"
    kind: single
    options: ["It is slow", "Values above 255 wrap around to small numbers", "uint8 cannot be added to"]
    correct: [1]
    explain: "Convert to a larger type, add, clip to 0-255, then convert back."
  - q: "How do you flip an image left to right?"
    kind: single
    options: ["img[::-1]", "img[:, ::-1]", "img.T"]
    correct: [1]
    explain: "Reversing the column axis mirrors the image horizontally."
  - q: "How do you crop rows 10-49 and columns 20-79?"
    kind: single
    options: ["img[10:50, 20:80]", "img[20:80, 10:50]", "img.crop(10, 20)"]
    correct: [0]
    explain: "Slice rows first, then columns."
---
To a computer, a picture is just a grid of numbers. Each **pixel** stores how bright it is, and a colour image stores three numbers per pixel: red, green and blue. That makes an image a perfect NumPy array, and everything you have learned (slicing, broadcasting, masks, aggregations) becomes an image-editing tool. Libraries such as Pillow, OpenCV, scikit-image and every deep-learning framework load images into NumPy arrays. This page builds small images from scratch, so you can see every number, and shows the operations that photo editors perform.

## Shape and channels

A **greyscale** image is a 2D array (height × width). A **colour** image is a 3D array (height × width × 3). Pixel values are usually `uint8`, from 0 (dark) to 255 (bright):

```python
import numpy as np

grey = np.array([
    [0, 64, 128, 192, 255],
    [0, 64, 128, 192, 255],
], dtype=np.uint8)
print(grey.shape, grey.dtype)

colour = np.zeros((2, 3, 3), dtype=np.uint8)
colour[0, 0] = [255, 0, 0]
colour[0, 1] = [0, 255, 0]
colour[0, 2] = [0, 0, 255]
colour[1, :] = [255, 255, 255]
print(colour.shape)
print(colour[0])
```

```text
(2, 5) uint8
(2, 3, 3)
[[255   0   0]
 [  0 255   0]
 [  0   0 255]]
```

The first image is a gradient from black to white. In the colour image, the top row holds pure red, green and blue pixels and the bottom row is white (all three channels at full strength).

To work with real photos, load them with a library, for example `np.asarray(Image.open("photo.jpg"))` with Pillow. The examples here create images in code so they run anywhere.

## A test image

Let us build a 6 × 8 colour image: a blue sky above green grass, with a yellow sun:

```python
import numpy as np

def make_scene():
    img = np.zeros((6, 8, 3), dtype=np.uint8)
    img[:3] = [100, 160, 255]
    img[3:] = [40, 170, 60]
    img[0:2, 5:7] = [255, 220, 0]
    return img

img = make_scene()
print(img.shape, img.size, "values")
print("pixel at row 0, col 5:", img[0, 5])
print("mean colour:", img.reshape(-1, 3).mean(axis=0).round(1))
```

```text
(6, 8, 3) 144 values
pixel at row 0, col 5: [255 220   0]
mean colour: [ 82.9 170.  136.2]
```

`img.reshape(-1, 3)` turns the image into a list of pixels (one row per pixel), so `mean(axis=0)` gives the average red, green and blue.

## Cropping, flipping and rotating

These are all slicing or reordering, with no maths:

```python
import numpy as np

img = np.arange(12).reshape(3, 4)
print(img)
print("crop:\n", img[0:2, 1:3])
print("mirror:\n", img[:, ::-1])
print("upside down:\n", img[::-1])
print("rotate 90:\n", np.rot90(img))
```

```text
[[ 0  1  2  3]
 [ 4  5  6  7]
 [ 8  9 10 11]]
crop:
 [[1 2]
 [5 6]]
mirror:
 [[ 3  2  1  0]
 [ 7  6  5  4]
 [11 10  9  8]]
upside down:
 [[ 8  9 10 11]
 [ 4  5  6  7]
 [ 0  1  2  3]]
rotate 90:
 [[ 3  7 11]
 [ 2  6 10]
 [ 1  5  9]
 [ 0  4  8]]
```

A small numeric "image" makes the movements easy to follow. For a colour image the same code works, because slicing only the first two axes leaves the colour channels untouched.

Shrinking by taking every second pixel is also slicing:

```python
import numpy as np

photo = np.zeros((480, 640, 3), dtype=np.uint8)
print(photo[::2, ::2].shape)
print(photo[100:300, 200:500].shape)
```

```text
(240, 320, 3)
(200, 300, 3)
```

## Brightness and contrast

Brightening means adding to every value. With `uint8`, values above 255 **wrap around**, turning bright pixels dark. Convert to a larger type, calculate, **clip** to 0–255 and convert back:

```python
import numpy as np

pixels = np.array([100, 200, 250], dtype=np.uint8)
print("wrong:", pixels + 50)
brighter = np.clip(pixels.astype(np.int16) + 50, 0, 255).astype(np.uint8)
print("right:", brighter)
```

```text
wrong: [150 250  44]
right: [150 250 255]
```

Contrast stretches values away from the middle grey (128):

```python
import numpy as np

pixels = np.array([60, 110, 128, 150, 200], dtype=np.uint8)
factor = 1.5
stretched = (pixels.astype(float) - 128) * factor + 128
print(np.clip(stretched, 0, 255).astype(np.uint8))
```

```text
[ 26 101 128 161 236]
```

Dark values get darker and bright ones brighter; the middle grey stays the same.

## Greyscale conversion

Converting colour to grey is a weighted average of the channels. Human eyes are most sensitive to green, so it gets the largest weight:

```python
import numpy as np

img = np.zeros((6, 8, 3), dtype=np.uint8)
img[:3] = [100, 160, 255]
img[3:] = [40, 170, 60]
img[0:2, 5:7] = [255, 220, 0]
weights = np.array([0.299, 0.587, 0.114])
grey = (img @ weights).round().astype(np.uint8)
print(grey.shape)
print(grey)
```

```text
(6, 8)
[[153 153 153 153 153 205 205 153]
 [153 153 153 153 153 205 205 153]
 [153 153 153 153 153 153 153 153]
 [119 119 119 119 119 119 119 119]
 [119 119 119 119 119 119 119 119]
 [119 119 119 119 119 119 119 119]]
```

`img @ weights` multiplies the last axis (the 3 channels) by the weights and adds them: a matrix product applied to every pixel at once. The sun is now the brightest area.

## Masks: selecting regions by colour

Boolean masks select pixels by colour, the basis of "magic wand" tools and green-screen effects:

```python
import numpy as np

img = np.zeros((6, 8, 3), dtype=np.uint8)
img[:3] = [100, 160, 255]
img[3:] = [40, 170, 60]
img[0:2, 5:7] = [255, 220, 0]
r, g, b = img[..., 0].astype(int), img[..., 1].astype(int), img[..., 2].astype(int)
is_grass = (g > 150) & (r < 100) & (b < 100)
print(is_grass.astype(int))
print("grass share:", is_grass.mean())
img[is_grass] = [200, 120, 40]
print("new ground colour:", img[5, 0])
```

```text
[[0 0 0 0 0 0 0 0]
 [0 0 0 0 0 0 0 0]
 [0 0 0 0 0 0 0 0]
 [1 1 1 1 1 1 1 1]
 [1 1 1 1 1 1 1 1]
 [1 1 1 1 1 1 1 1]]
grass share: 0.5
new ground colour: [200 120  40]
```

The mask is 2D (one value per pixel). Using it on the 3D image selects whole pixels, so assigning a colour repaints the grass brown.

## Channels and colour adjustments

Each channel is a 2D slice. Scaling channels with broadcasting changes the colour balance:

```python
import numpy as np

img = np.full((2, 2, 3), [120, 120, 120], dtype=np.uint8)
warm = np.clip(img * np.array([1.2, 1.0, 0.8]), 0, 255).astype(np.uint8)
print(warm[0, 0])
negative = 255 - img
print(negative[0, 0])
print("channel means:", warm.mean(axis=(0, 1)))
```

```text
[144 120  96]
[135 135 135]
channel means: [144. 120.  96.]
```

Multiplying by `[1.2, 1.0, 0.8]` boosts red and reduces blue for a warmer look. `255 - img` produces a photographic negative.

## A simple blur filter

A **box blur** replaces each pixel with the average of its neighbourhood. Shifting slices of a padded image adds the neighbours up without loops:

```python
import numpy as np

img = np.zeros((5, 5))
img[2, 2] = 90
padded = np.pad(img, 1, mode="edge")
blurred = np.zeros_like(img)
for dy in (-1, 0, 1):
    for dx in (-1, 0, 1):
        blurred += padded[1 + dy:6 + dy, 1 + dx:6 + dx]
blurred /= 9
print(blurred)
```

```text
[[ 0.  0.  0.  0.  0.]
 [ 0. 10. 10. 10.  0.]
 [ 0. 10. 10. 10.  0.]
 [ 0. 10. 10. 10.  0.]
 [ 0.  0.  0.  0.  0.]]
```

The single bright pixel spreads into a soft 3 × 3 patch. The loops run only 9 times (once per neighbour position), not once per pixel; each step adds a whole shifted image. Image libraries use the same idea, called **convolution**, with many kinds of filters for sharpening, edge detection and more.

## Histograms of brightness

Counting pixel values shows whether an image is too dark or too bright:

```python
import numpy as np

rng = np.random.default_rng(seed=3)
dark_photo = rng.normal(loc=60, scale=20, size=(100, 100)).clip(0, 255).astype(np.uint8)
counts, edges = np.histogram(dark_photo, bins=[0, 64, 128, 192, 256])
for count, lo, hi in zip(counts, edges[:-1], edges[1:]):
    print(f"{lo:3d}-{hi - 1:3d}: {count / dark_photo.size:.0%}")
```

```text
  0- 63: 57%
 64-127: 42%
128-191: 0%
192-255: 0%
```

Nearly every pixel is in the darker half of the range, and most are in the darkest quarter: this photo needs brightening.

## Common mistakes

- **Mixing up width and height**: shapes are (rows, columns) = (height, width).
- **Doing maths on `uint8`** and getting wrapped values: convert, clip and convert back.
- **Forgetting the channel axis**: a mask for pixels is 2D; colours are the last axis.
- **Channel order**: OpenCV stores colours as BGR, not RGB. Reverse with `img[..., ::-1]`.
- **Saving float images** with values 0–1 when the library expects 0–255 (or the other way round).

## Summary

- Images are arrays: (height, width) for grey, (height, width, 3) for colour, usually `uint8`.
- Cropping, flipping and resizing are slicing; `np.rot90` rotates.
- Brightness and contrast are arithmetic; convert to a larger type and clip to 0–255.
- Greyscale is a weighted sum of channels (`img @ weights`); masks select regions by colour.
- Filters such as blur combine shifted copies of the image; histograms reveal exposure.
