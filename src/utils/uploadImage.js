import axios from "axios";

const IMGBB_API_KEY = "425878c6318fb2ac0bfbb35ada9925e8";
const MAX_IMGBB_SIZE_BYTES = 32 * 1024 * 1024;

const isHeicFile = (file) =>
  /image\/hei[cf]/i.test(file?.type || "") ||
  /\.hei[cf]$/i.test(file?.name || "");

/**
 * Uploads a local image File object to ImgBB and returns the hosted image URL.
 * Converts iPhone HEIC/HEIF files to JPEG before uploading when needed.
 * @param {File} imageFile - The file selected from an HTML file input element.
 * @returns {Promise<string>} Hosted image URL from ImgBB.
 */
export const uploadToImgBB = async (imageFile) => {
  if (!imageFile) {
    throw new Error("No image file provided.");
  }

  let fileToUpload = imageFile;

  if (isHeicFile(imageFile)) {
    try {
      const heic2anyModule = await import("heic2any");
      const heic2any = heic2anyModule.default || heic2anyModule;
      const converted = await heic2any({
        blob: imageFile,
        toType: "image/jpeg",
        quality: 0.9,
      });
      const convertedBlob = Array.isArray(converted) ? converted[0] : converted;
      const safeName = (imageFile.name || "photo.heic").replace(
        /\.hei[cf]$/i,
        ".jpg",
      );
      fileToUpload = new File([convertedBlob], safeName, {
        type: "image/jpeg",
      });
    } catch (convErr) {
      console.error("HEIC conversion failed:", convErr);
      throw new Error(
        "Could not convert iPhone HEIC photo. Please use JPG or PNG format.",
      );
    }
  }

  if (fileToUpload.size > MAX_IMGBB_SIZE_BYTES) {
    throw new Error("Image size exceeds ImgBB's 32MB limit.");
  }

  const formData = new FormData();
  formData.append("image", fileToUpload);

  try {
    const response = await axios.post(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      formData,
    );

    if (
      response.data &&
      response.data.success &&
      response.data.data &&
      (response.data.data.display_url || response.data.data.url)
    ) {
      return response.data.data.display_url || response.data.data.url;
    }

    throw new Error(response.data?.error?.message || "ImgBB upload failed.");
  } catch (error) {
    console.error("ImgBB Upload Error:", error);
    const apiMessage =
      error.response?.data?.error?.message ||
      error.response?.data?.status_txt ||
      error.message;
    throw new Error(apiMessage || "Failed to upload image to ImgBB.");
  }
};
