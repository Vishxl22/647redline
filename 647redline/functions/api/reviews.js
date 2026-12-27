// POST /api/reviews
// Returns the approved reviews for one part.

import { getApprovedReviews } from '../../services/database.js';
import { answer, readText } from '../../services/replies.js';

export function onRequestPost({ request, env }) {
  return answer(async () => {
    const data = await request.json();
    return { reviews: await getApprovedReviews(env, readText(data.productId, 'part', 100)) };
  });
}
