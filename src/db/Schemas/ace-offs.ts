import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
  },
  // Sort key for the queue. Sparse and monotonic: appending uses max(position) + 1,
  // removal just deletes the row. Only relative order matters, so nothing is renumbered.
  position: {
    type: Number,
    required: true,
  },
});

export default mongoose.model('ace-offs', schema);
