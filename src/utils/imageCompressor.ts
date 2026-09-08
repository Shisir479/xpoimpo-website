export interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  mimeType?: string;
}

/**
 * Compresses an image file client-side using HTML5 Canvas.
 * Returns a high-quality, lightweight Base64 Data URL.
 */
export const compressImageFile = (
  file: File,
  options: CompressImageOptions = {}
): Promise<string> => {
  const {
    maxWidth = 500,
    maxHeight = 500,
    quality = 0.85,
    mimeType = "image/jpeg",
  } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Selected file is not an image"));
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) {
        reject(new Error("Failed to read image file"));
        return;
      }

      const img = new Image();
      img.src = src;

      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          let { width, height } = img;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(src);
            return;
          }

          // Clear and fill background for transparency handling in JPEGs
          if (mimeType === "image/jpeg") {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, width, height);
          }

          ctx.drawImage(img, 0, 0, width, height);

          const compressedDataUrl = canvas.toDataURL(mimeType, quality);
          resolve(compressedDataUrl);
        } catch {
          resolve(src);
        }
      };

      img.onerror = () => {
        resolve(src);
      };
    };

    reader.onerror = (err) => reject(err);
  });
};
