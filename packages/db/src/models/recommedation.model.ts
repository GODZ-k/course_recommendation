import { Schema, model, Types } from 'mongoose';

const RecommendationSchema = new Schema({
  user: { type: Types.ObjectId, ref: 'User', required: true }, // Reference to the user (admin)
  preferences: {
    topics: [{ type: String }],
    skillLevel: { type: String },
  },
  recommendations: [
    {
      course_id: { type: String },
      title: { type: String },
      description: { type: String },
      category: { type: String },
      instructor: { type: String },
      duration: { type: String },
    }
  ],
  source: { type: String, default: 'GeminiAI' }, // e.g., GeminiAI, mock
}, { timestamps: true });

export default model('Recommendation', RecommendationSchema);