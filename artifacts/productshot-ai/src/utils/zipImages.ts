import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface ImageToZip {
  base64: string;
  filename: string;
}

export const zipImages = async (images: ImageToZip[], zipFilename: string = 'product-shots.zip') => {
  const zip = new JSZip();
  
  images.forEach((img) => {
    zip.file(img.filename, img.base64, { base64: true });
  });

  const content = await zip.generateAsync({ type: 'blob' });
  saveAs(content, zipFilename);
};
