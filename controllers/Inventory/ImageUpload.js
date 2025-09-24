const { config } = require("dotenv");
const { initializeApp } = require("firebase/app");
const { getStorage, ref, getDownloadURL, uploadBytesResumable,deleteObject } = require("firebase/storage");
const multer = require ("multer");
const { firebaseConfig } = require("../../config/firebase-config");
const logger = require("../../logger");


const firebasaeApp = initializeApp(firebaseConfig);

// Initialize Cloud Storage and get a reference to the service
const storage = getStorage(firebasaeApp);

// Setting up multer as a middleware to grab photo uploads
const upload = multer({ storage: multer.memoryStorage() }).single("image");
const ImageUpload = (req, res) => {
  logger.info("[ImageUpload] Upload request received", { ip: req.ip });
  upload(req, res, async (err) => {
  try {
    const dateTime = giveCurrentDateTime();
    const storageRef = ref(storage,  `Inventory/${req.file.originalname}_${dateTime}.${req.file.mimetype}`);
    const metadata = {
      contentType: req.file.mimetype,
    };
    const snapshot = await uploadBytesResumable(storageRef, req.file.buffer, metadata);
    const downloadURL = await getDownloadURL(snapshot.ref);
    req.imageUrl = downloadURL;
    logger.info('File successfully uploaded.', { name: req.file.originalname, ip: req.ip });
    const response = {
        message: 'File uploaded to Firebase Storage',
        name: req.file.originalname,
        type: req.file.mimetype,
        downloadURL: downloadURL
      };
    logger.info('Response:', { response, ip: req.ip });
    return res.status(200).json(response);
  } catch (error) {
    logger.error('[ImageUpload] Error uploading file', { error, ip: req.ip });
    return res.status(400).send(error.message)
  }
  });
}

const giveCurrentDateTime = () => {
    const today = new Date();
    const date = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
    const time = today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
    const dateTime = date + ' ' + time;
    return dateTime;
};

const DeleteImage = async (req, res) => {
  const imageUrl = req.body.Url;
  logger.info('[DeleteImage] Delete image request received', { imageUrl, ip: req.ip });
  try {
    const fileRef = ref(storage, imageUrl);
    await deleteObject(fileRef);
    logger.info('File successfully deleted from Firebase Storage.', { imageUrl, ip: req.ip });
    return res.status(200).send('File deleted successfully');
  } catch (error) {
    logger.error('Error deleting file from Firebase Storage', { error, imageUrl, ip: req.ip });
    return res.status(500).send('Error deleting file');
  }
};


module.exports = { ImageUpload, DeleteImage };