const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');

let gfs;
mongoose.connection.once('open', () => {
  gfs = new GridFSBucket(mongoose.connection.db, {
    bucketName: 'scans'
  });
});

const storeFile = (fileBuffer, filename) => {
  return new Promise((resolve, reject) => {
    const uploadStream = gfs.openUploadStream(filename);
    uploadStream.write(fileBuffer);
    uploadStream.end((error) => {
      if (error) return reject(error);
      resolve(filename);
    });
  });
};

const getFileStream = (filename) => {
  return gfs.openDownloadStreamByName(filename);
};

module.exports = { storeFile, getFileStream };