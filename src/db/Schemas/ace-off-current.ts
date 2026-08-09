import mongoose from 'mongoose';

// Singleton document describing the ace-off theme that is currently live in #ace-off.
// Separate from the `ace-offs` queue, which holds only future (not-yet-posted) themes.
const schema = new mongoose.Schema({
  message: {
    type: String,
    required: true,
  },
  messageId: {
    type: String,
    required: true,
  },
  postedAt: {
    type: Date,
    required: true,
  },
});

export default mongoose.model('ace-off-current', schema);
